package service

import (
	"context"
	"testing"
	"time"

	"github.com/google/uuid"

	"github.com/alv67/peculium/internal/cache"
	"github.com/alv67/peculium/internal/model"
)

// backupSplitRepo is a no-splits stand-in for repository.SplitRepository,
// just enough for series.Recompute to run over the backupStore fakes.
type backupSplitRepo struct{}

func (backupSplitRepo) Upsert(ctx context.Context, sp *model.Split) error { return nil }
func (backupSplitRepo) FindByAssets(ctx context.Context, assetIDs []uuid.UUID) ([]*model.Split, error) {
	return nil, nil
}

func newPortfolioIOService(store *backupStore) *Service {
	repos := store.repos()
	repos.FX = &fakeFXRepo{}
	repos.Split = backupSplitRepo{}
	repos.Series = &fakeSeriesRepo{}
	return New(repos, nil, nil, nil, time.Minute, time.Hour, cache.New(nil), 0, 0, nil, nil)
}

func TestImportPortfolio_OverwriteKeepsID(t *testing.T) {
	store := newBackupStore()
	userID := store.seedUser("io@example.com", "IO", "USD")
	vwce := store.seedAsset("VWCE", "Vanguard All-World", model.AssetTypeETF, "EUR", "IE00B4L5Y983", "manual", "equity")
	other := store.seedAsset("OTHER", "Other Co", model.AssetTypeStock, "USD", "", "yahoo", "equity")
	pfID := store.seedPortfolio(userID, "Old name", "EUR", backupDay(2024, 1, 1))
	store.seedTx(pfID, vwce, model.TxBuy, "5", "100", "0", backupDay(2024, 2, 1), "old tx")
	keepID := store.seedPortfolio(userID, "Keep", "USD", backupDay(2024, 1, 2))
	store.seedTx(keepID, other, model.TxBuy, "1", "10", "0", backupDay(2024, 3, 1), "")

	svc := newPortfolioIOService(store)
	doc := &model.PortfolioExport{
		Version:   1,
		Portfolio: model.ExportPortfolio{Name: "Doc name", Description: "doc desc", Currency: "USD"},
		Assets: []model.ExportAsset{
			{Ticker: "VWCE", Name: "Vanguard All-World", Type: model.AssetTypeETF, Currency: "EUR", ISIN: "IE00B4L5Y983"},
		},
		Transactions: []model.ExportTransaction{
			{Date: backupDay(2025, 1, 5), Type: model.TxBuy, AssetTicker: "VWCE", Quantity: dec("10"), Price: dec("98.5"), Fees: dec("1")},
			{Date: backupDay(2025, 2, 6), Type: model.TxDividend, AssetTicker: "VWCE", Quantity: dec("0"), Price: dec("12.34")},
		},
	}

	got, err := svc.ImportPortfolio(context.Background(), userID, doc, "overwrite", "", &pfID)
	if err != nil {
		t.Fatalf("overwrite import: %v", err)
	}
	if got.ID != pfID {
		t.Fatalf("overwrite changed the portfolio id: got %s, want %s", got.ID, pfID)
	}
	if got.Name != "Doc name" || got.Description != "doc desc" || got.Currency != "USD" {
		t.Errorf("portfolio after overwrite = %+v, want the document's name/description/currency", got)
	}
	txs := store.txsOf(pfID)
	if len(txs) != 2 {
		t.Fatalf("transactions after overwrite = %d, want 2", len(txs))
	}
	for _, tx := range txs {
		if tx.Notes == "old tx" {
			t.Error("the pre-existing transaction survived the overwrite")
		}
	}
	if len(store.txsOf(keepID)) != 1 {
		t.Error("overwrite must not touch transactions of other portfolios")
	}

	got2, err := svc.ImportPortfolio(context.Background(), userID, doc, "new", "", nil)
	if err != nil {
		t.Fatalf("new-mode import: %v", err)
	}
	if got2.ID == pfID {
		t.Error("new mode reused the existing portfolio id")
	}
	if got2.Name != "Doc name" {
		t.Errorf("new-mode portfolio name = %q, want the document's", got2.Name)
	}
	if len(store.txsOf(pfID)) != 2 {
		t.Error("the new-mode import must not touch the overwritten portfolio")
	}
}

func TestImportPortfolio_OverwriteForbidden(t *testing.T) {
	store := newBackupStore()
	owner := store.seedUser("owner@example.com", "Owner", "USD")
	stranger := store.seedUser("stranger@example.com", "Stranger", "USD")
	pfID := store.seedPortfolio(owner, "Mine", "USD", backupDay(2024, 1, 1))
	store.seedTx(pfID, store.seedAsset("ACME", "Acme", model.AssetTypeStock, "USD", "", "yahoo", "equity"),
		model.TxBuy, "1", "10", "0", backupDay(2024, 2, 1), "")

	svc := newPortfolioIOService(store)
	doc := &model.PortfolioExport{
		Version:   1,
		Portfolio: model.ExportPortfolio{Name: "Theirs", Currency: "USD"},
	}
	if _, err := svc.ImportPortfolio(context.Background(), stranger, doc, "overwrite", "", &pfID); err != ErrForbidden {
		t.Fatalf("error = %v, want ErrForbidden", err)
	}
	if len(store.txsOf(pfID)) != 1 {
		t.Error("a forbidden overwrite must leave the transactions untouched")
	}
}
