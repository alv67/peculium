package repository

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/shopspring/decimal"

	"github.com/alv67/peculium/internal/model"
)

type PriceRepository interface {
	Create(ctx context.Context, price *model.Price) (*model.Price, error)
	// UpsertBatch persists many prices with a few multi-row upserts instead of
	// one statement per bar, upserting on (asset_id, date). It returns how many
	// rows were written; on a mid-way error the count reflects the chunks that
	// already committed. The caller must not pass duplicate (asset_id, date)
	// pairs in one call (Postgres rejects affecting a row twice in one INSERT).
	UpsertBatch(ctx context.Context, prices []*model.Price) (int, error)
	FindByAsset(ctx context.Context, assetID uuid.UUID) ([]*model.Price, error)
	FindLatest(ctx context.Context, assetID uuid.UUID) (*model.Price, error)
	FindLatestForAssets(ctx context.Context, assetIDs []uuid.UUID) (map[uuid.UUID]*model.Price, error)
	// FindLatestWithTrades is FindLatestForAssets plus the read-only
	// transaction-derived price points (latest point per asset, stored bars
	// winning on the same date). FindLatestForAssets stays stored-only: the
	// Yahoo staleness check must not treat a trade as an up-to-date price.
	FindLatestWithTrades(ctx context.Context, assetIDs []uuid.UUID) (map[uuid.UUID]*model.Price, error)
	// FindTradePrices returns the transaction-derived points of the given
	// assets (source "transaction"), ordered by asset and date ASC.
	FindTradePrices(ctx context.Context, assetIDs []uuid.UUID) ([]*model.Price, error)
	FindManualByAssets(ctx context.Context, assetIDs []uuid.UUID) ([]*model.Price, error)
	// DeleteManual removes the manual price bar stored for (assetID, date)
	// and returns how many rows were deleted (0 = no manual bar on that
	// date). Yahoo rows are never matched, whatever the asset's price_source.
	DeleteManual(ctx context.Context, assetID uuid.UUID, date time.Time) (int64, error)
	FindForPortfolio(ctx context.Context, portfolioID uuid.UUID) ([]model.Price, error)
	MinMaxDate(ctx context.Context, assetID uuid.UUID) (earliest, latest *time.Time, err error)
	ReferenceCloses(ctx context.Context, assetID uuid.UUID, dates []time.Time) (map[time.Time]decimal.Decimal, error)
}

type priceRepo struct {
	db DBTX
}

// tradePointsSQL derives read-only price points from buy/sell transactions:
// one per asset UTC day (the last trade entered wins), close = trade price,
// open/high/low = close, volume = 0, source = 'transaction'. A point exists
// only where no stored prices row covers that day, so stored bars always win
// on the same date. Wrap it as `(tradePointsSQL) tp` and filter as needed.
const tradePointsSQL = `
	SELECT DISTINCT ON (t.asset_id, t.day)
		'00000000-0000-0000-0000-000000000000'::uuid AS id,
		t.asset_id,
		t.day AT TIME ZONE 'UTC' AS date,
		t.price AS open, t.price AS high, t.price AS low, t.price AS close,
		0::bigint AS volume,
		'transaction'::text AS source,
		t.day AT TIME ZONE 'UTC' AS created_at
	FROM (
		SELECT asset_id,
			date_trunc('day', date AT TIME ZONE 'UTC') AS day,
			price, created_at, id
		FROM transactions
		WHERE type IN ('buy', 'sell') AND price > 0
	) t
	WHERE NOT EXISTS (
		SELECT 1 FROM prices p WHERE p.asset_id = t.asset_id AND p.date = (t.day AT TIME ZONE 'UTC')
	)
	ORDER BY t.asset_id, t.day, t.created_at DESC, t.id DESC`

// storedPricesSelect is the full stored-row projection; callers append their
// WHERE clause and UNION it with the trade points.
const storedPricesSelect = `SELECT id, asset_id, date, open, high, low, close, volume, source, created_at FROM prices`

func (r *priceRepo) Create(ctx context.Context, price *model.Price) (*model.Price, error) {
	p := &model.Price{}
	err := r.db.QueryRow(ctx,
		`INSERT INTO prices (asset_id, date, open, high, low, close, volume, source)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		 ON CONFLICT (asset_id, date) DO UPDATE
		   SET open = $3, high = $4, low = $5, close = $6, volume = $7, source = $8
		 RETURNING id, asset_id, date, open, high, low, close, volume, source, created_at`,
		price.AssetID, price.Date, price.Open, price.High, price.Low, price.Close, price.Volume, price.Source,
	).Scan(&p.ID, &p.AssetID, &p.Date, &p.Open, &p.High, &p.Low, &p.Close, &p.Volume, &p.Source, &p.CreatedAt)
	if err != nil {
		return nil, err
	}
	return p, nil
}

// priceUpsertBatch is how many rows go into one multi-row INSERT: 500 keeps
// the statement well under PostgreSQL's parameter limit (8 params per row)
// while collapsing a full history backfill into a handful of round-trips.
const priceUpsertBatch = 500

func (r *priceRepo) UpsertBatch(ctx context.Context, prices []*model.Price) (int, error) {
	written := 0
	for start := 0; start < len(prices); start += priceUpsertBatch {
		end := start + priceUpsertBatch
		if end > len(prices) {
			end = len(prices)
		}
		chunk := prices[start:end]

		var sb strings.Builder
		sb.WriteString(`INSERT INTO prices (asset_id, date, open, high, low, close, volume, source) VALUES `)
		args := make([]any, 0, len(chunk)*8)
		for i, p := range chunk {
			if i > 0 {
				sb.WriteByte(',')
			}
			n := i * 8
			fmt.Fprintf(&sb, "($%d,$%d,$%d,$%d,$%d,$%d,$%d,$%d)", n+1, n+2, n+3, n+4, n+5, n+6, n+7, n+8)
			args = append(args, p.AssetID, p.Date, p.Open, p.High, p.Low, p.Close, p.Volume, p.Source)
		}
		sb.WriteString(` ON CONFLICT (asset_id, date) DO UPDATE
			SET open = EXCLUDED.open, high = EXCLUDED.high, low = EXCLUDED.low,
			    close = EXCLUDED.close, volume = EXCLUDED.volume, source = EXCLUDED.source`)

		tag, err := r.db.Exec(ctx, sb.String(), args...)
		if err != nil {
			return written, err
		}
		written += int(tag.RowsAffected())
	}
	return written, nil
}

func (r *priceRepo) FindByAsset(ctx context.Context, assetID uuid.UUID) ([]*model.Price, error) {
	rows, err := r.db.Query(ctx,
		`SELECT id, asset_id, date, open, high, low, close, volume, source, created_at
		 FROM (
			`+storedPricesSelect+` WHERE asset_id = $1
			UNION ALL
			SELECT * FROM (`+tradePointsSQL+`) tp WHERE tp.asset_id = $1
		 ) u ORDER BY date DESC`,
		assetID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	prices := make([]*model.Price, 0)
	for rows.Next() {
		p := &model.Price{}
		if err := rows.Scan(&p.ID, &p.AssetID, &p.Date, &p.Open, &p.High, &p.Low, &p.Close, &p.Volume, &p.Source, &p.CreatedAt); err != nil {
			return nil, err
		}
		prices = append(prices, p)
	}
	return prices, nil
}

// FindLatest returns the most recent price point of an asset: a stored bar
// or, on a day without one, a transaction-derived point. pgx.ErrNoRows when
// neither exists.
func (r *priceRepo) FindLatest(ctx context.Context, assetID uuid.UUID) (*model.Price, error) {
	p := &model.Price{}
	err := r.db.QueryRow(ctx,
		`SELECT id, asset_id, date, open, high, low, close, volume, source, created_at
		 FROM (
			`+storedPricesSelect+` WHERE asset_id = $1
			UNION ALL
			SELECT * FROM (`+tradePointsSQL+`) tp WHERE tp.asset_id = $1
		 ) u ORDER BY date DESC LIMIT 1`,
		assetID,
	).Scan(&p.ID, &p.AssetID, &p.Date, &p.Open, &p.High, &p.Low, &p.Close, &p.Volume, &p.Source, &p.CreatedAt)
	if err != nil {
		return nil, err
	}
	return p, nil
}

func (r *priceRepo) FindLatestForAssets(ctx context.Context, assetIDs []uuid.UUID) (map[uuid.UUID]*model.Price, error) {
	if len(assetIDs) == 0 {
		return map[uuid.UUID]*model.Price{}, nil
	}
	rows, err := r.db.Query(ctx,
		`SELECT DISTINCT ON (asset_id) asset_id, id, date, open, high, low, close, volume, source, created_at
		 FROM prices
		 WHERE asset_id = ANY($1::uuid[])
		 ORDER BY asset_id, date DESC`,
		assetIDs,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	latest := make(map[uuid.UUID]*model.Price)
	for rows.Next() {
		p := &model.Price{}
		if err := rows.Scan(&p.AssetID, &p.ID, &p.Date, &p.Open, &p.High, &p.Low, &p.Close, &p.Volume, &p.Source, &p.CreatedAt); err != nil {
			return nil, err
		}
		latest[p.AssetID] = p
	}
	return latest, rows.Err()
}

// FindLatestWithTrades is the trade-aware FindLatestForAssets: the latest
// point per asset over stored bars plus transaction-derived points. Stored
// bars win on the same date because trade points skip days that already
// have a stored row.
func (r *priceRepo) FindLatestWithTrades(ctx context.Context, assetIDs []uuid.UUID) (map[uuid.UUID]*model.Price, error) {
	if len(assetIDs) == 0 {
		return map[uuid.UUID]*model.Price{}, nil
	}
	rows, err := r.db.Query(ctx,
		`SELECT DISTINCT ON (asset_id) id, asset_id, date, open, high, low, close, volume, source, created_at
		 FROM (
			`+storedPricesSelect+` WHERE asset_id = ANY($1::uuid[])
			UNION ALL
			SELECT * FROM (`+tradePointsSQL+`) tp WHERE tp.asset_id = ANY($1::uuid[])
		 ) u ORDER BY asset_id, date DESC`,
		assetIDs,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	latest := make(map[uuid.UUID]*model.Price)
	for rows.Next() {
		p := &model.Price{}
		if err := rows.Scan(&p.ID, &p.AssetID, &p.Date, &p.Open, &p.High, &p.Low, &p.Close, &p.Volume, &p.Source, &p.CreatedAt); err != nil {
			return nil, err
		}
		latest[p.AssetID] = p
	}
	return latest, rows.Err()
}

// FindTradePrices returns the unshadowed transaction-derived points of the
// given assets, ordered by asset and date ASC. They are read-only: nothing
// here touches the prices table.
func (r *priceRepo) FindTradePrices(ctx context.Context, assetIDs []uuid.UUID) ([]*model.Price, error) {
	if len(assetIDs) == 0 {
		return []*model.Price{}, nil
	}
	rows, err := r.db.Query(ctx,
		`SELECT id, asset_id, date, open, high, low, close, volume, source, created_at
		 FROM (`+tradePointsSQL+`) tp WHERE tp.asset_id = ANY($1::uuid[])
		 ORDER BY asset_id, date ASC`,
		assetIDs,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	prices := make([]*model.Price, 0)
	for rows.Next() {
		p := &model.Price{}
		if err := rows.Scan(&p.ID, &p.AssetID, &p.Date, &p.Open, &p.High, &p.Low, &p.Close, &p.Volume, &p.Source, &p.CreatedAt); err != nil {
			return nil, err
		}
		prices = append(prices, p)
	}
	return prices, rows.Err()
}

// FindManualByAssets returns every manually-entered price row (source
// "manual") stored for the given assets, ordered by asset and date. Yahoo
// rows are excluded by design: they are refetchable market data, manual rows
// are user input.
func (r *priceRepo) FindManualByAssets(ctx context.Context, assetIDs []uuid.UUID) ([]*model.Price, error) {
	if len(assetIDs) == 0 {
		return []*model.Price{}, nil
	}
	rows, err := r.db.Query(ctx,
		`SELECT id, asset_id, date, open, high, low, close, volume, source, created_at
		 FROM prices WHERE asset_id = ANY($1::uuid[]) AND source = 'manual' ORDER BY asset_id, date ASC`,
		assetIDs,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	prices := make([]*model.Price, 0)
	for rows.Next() {
		p := &model.Price{}
		if err := rows.Scan(&p.ID, &p.AssetID, &p.Date, &p.Open, &p.High, &p.Low, &p.Close, &p.Volume, &p.Source, &p.CreatedAt); err != nil {
			return nil, err
		}
		prices = append(prices, p)
	}
	return prices, rows.Err()
}

func (r *priceRepo) DeleteManual(ctx context.Context, assetID uuid.UUID, date time.Time) (int64, error) {
	tag, err := r.db.Exec(ctx,
		`DELETE FROM prices WHERE asset_id = $1 AND date = $2 AND source = 'manual'`,
		assetID, date,
	)
	if err != nil {
		return 0, err
	}
	return tag.RowsAffected(), nil
}

func (r *priceRepo) FindForPortfolio(ctx context.Context, portfolioID uuid.UUID) ([]model.Price, error) {
	rows, err := r.db.Query(ctx,
		`SELECT asset_id, date, close FROM (
			SELECT p.asset_id, p.date, p.close
			 FROM prices p
			 WHERE p.asset_id IN (SELECT DISTINCT asset_id FROM transactions WHERE portfolio_id = $1)
			   AND p.date >= (SELECT MIN(date::date) FROM transactions WHERE portfolio_id = $1)
			UNION ALL
			SELECT tp.asset_id, tp.date, tp.close
			 FROM (`+tradePointsSQL+`) tp
			 WHERE tp.asset_id IN (SELECT DISTINCT asset_id FROM transactions WHERE portfolio_id = $1)
			   AND tp.date >= (SELECT MIN(date::date) FROM transactions WHERE portfolio_id = $1)
		 ) u ORDER BY date ASC`,
		portfolioID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	prices := make([]model.Price, 0)
	for rows.Next() {
		var pr model.Price
		if err := rows.Scan(&pr.AssetID, &pr.Date, &pr.Close); err != nil {
			return nil, err
		}
		prices = append(prices, pr)
	}
	return prices, rows.Err()
}

// MinMaxDate covers stored bars only, by design: data-status and Yahoo
// history decisions must not count transaction-derived points.
func (r *priceRepo) MinMaxDate(ctx context.Context, assetID uuid.UUID) (*time.Time, *time.Time, error) {
	var earliest, latest *time.Time
	err := r.db.QueryRow(ctx,
		`SELECT MIN(date), MAX(date) FROM prices WHERE asset_id = $1`,
		assetID,
	).Scan(&earliest, &latest)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil, nil
		}
		return nil, nil, err
	}
	return earliest, latest, nil
}

// ReferenceCloses returns, for each reference date, the close of the most
// recent price point (stored bar or transaction-derived) not later than that
// date. Dates with no such price are absent from the returned map.
func (r *priceRepo) ReferenceCloses(ctx context.Context, assetID uuid.UUID, dates []time.Time) (map[time.Time]decimal.Decimal, error) {
	if len(dates) == 0 {
		return map[time.Time]decimal.Decimal{}, nil
	}

	refDates := make([]time.Time, len(dates))
	for i, d := range dates {
		refDates[i] = time.Date(d.Year(), d.Month(), d.Day(), 0, 0, 0, 0, time.UTC)
	}
	sort.Slice(refDates, func(i, j int) bool { return refDates[i].Before(refDates[j]) })

	rows, err := r.db.Query(ctx,
		`SELECT date, close FROM prices WHERE asset_id = $1
		 UNION ALL
		 SELECT date, close FROM (`+tradePointsSQL+`) tp WHERE tp.asset_id = $1
		 ORDER BY date ASC`,
		assetID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	type closeBar struct {
		date  time.Time
		close decimal.Decimal
	}
	var bars []closeBar
	for rows.Next() {
		var b closeBar
		if err := rows.Scan(&b.date, &b.close); err != nil {
			return nil, err
		}
		bars = append(bars, b)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	closes := make(map[time.Time]decimal.Decimal, len(refDates))
	pos := 0
	for _, ref := range refDates {
		for pos < len(bars) && !bars[pos].date.After(ref) {
			pos++
		}
		if pos > 0 {
			closes[ref] = bars[pos-1].close
		}
	}
	return closes, nil
}
