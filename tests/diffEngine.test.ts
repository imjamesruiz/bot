import { compareSnapshots } from "../src/polling/diffEngine";
import { ProductSnapshot } from "../src/types/snapshot";

function makeSnapshot(overrides: Partial<ProductSnapshot> = {}): ProductSnapshot {
  return {
    id: "snap-1",
    productId: "prod-1",
    retailer: "TARGET",
    name: "Test Product",
    price: 29.99,
    currency: "USD",
    stockStatus: "IN_STOCK",
    url: "https://example.com",
    checkedAt: new Date().toISOString(),
    rawHash: "abc123",
    ...overrides,
  };
}

describe("compareSnapshots", () => {
  it("returns no alerts when previous is null (first snapshot)", () => {
    const current = makeSnapshot({ stockStatus: "IN_STOCK" });
    const diff = compareSnapshots(null, current);

    expect(diff.restocked).toBe(false);
    expect(diff.wentOutOfStock).toBe(false);
    expect(diff.priceChanged).toBe(false);
    expect(diff.currentSnapshot).toBe(current);
  });

  it("detects OUT_OF_STOCK → IN_STOCK as restocked", () => {
    const previous = makeSnapshot({ stockStatus: "OUT_OF_STOCK" });
    const current = makeSnapshot({ stockStatus: "IN_STOCK" });
    const diff = compareSnapshots(previous, current);

    expect(diff.restocked).toBe(true);
    expect(diff.wentOutOfStock).toBe(false);
    expect(diff.previousStatus).toBe("OUT_OF_STOCK");
    expect(diff.currentStatus).toBe("IN_STOCK");
  });

  it("does NOT flag IN_STOCK → IN_STOCK as restocked", () => {
    const previous = makeSnapshot({ stockStatus: "IN_STOCK" });
    const current = makeSnapshot({ stockStatus: "IN_STOCK" });
    const diff = compareSnapshots(previous, current);

    expect(diff.restocked).toBe(false);
  });

  it("detects IN_STOCK → OUT_OF_STOCK as wentOutOfStock", () => {
    const previous = makeSnapshot({ stockStatus: "IN_STOCK" });
    const current = makeSnapshot({ stockStatus: "OUT_OF_STOCK" });
    const diff = compareSnapshots(previous, current);

    expect(diff.wentOutOfStock).toBe(true);
    expect(diff.restocked).toBe(false);
  });

  it("detects UNKNOWN → IN_STOCK as restocked", () => {
    const previous = makeSnapshot({ stockStatus: "UNKNOWN" });
    const current = makeSnapshot({ stockStatus: "IN_STOCK" });
    const diff = compareSnapshots(previous, current);

    expect(diff.restocked).toBe(true);
  });

  it("detects a price decrease", () => {
    const previous = makeSnapshot({ price: 49.99 });
    const current = makeSnapshot({ price: 44.99 });
    const diff = compareSnapshots(previous, current);

    expect(diff.priceChanged).toBe(true);
    expect(diff.previousPrice).toBe(49.99);
    expect(diff.currentPrice).toBe(44.99);
  });

  it("detects a price increase", () => {
    const previous = makeSnapshot({ price: 29.99 });
    const current = makeSnapshot({ price: 34.99 });
    const diff = compareSnapshots(previous, current);

    expect(diff.priceChanged).toBe(true);
  });

  it("does NOT flag price change when prices are equal", () => {
    const previous = makeSnapshot({ price: 29.99 });
    const current = makeSnapshot({ price: 29.99 });
    const diff = compareSnapshots(previous, current);

    expect(diff.priceChanged).toBe(false);
  });

  it("does NOT flag price change when previous price is null", () => {
    const previous = makeSnapshot({ price: null });
    const current = makeSnapshot({ price: 29.99 });
    const diff = compareSnapshots(previous, current);

    expect(diff.priceChanged).toBe(false);
  });

  it("does NOT flag price change when current price is null", () => {
    const previous = makeSnapshot({ price: 29.99 });
    const current = makeSnapshot({ price: null });
    const diff = compareSnapshots(previous, current);

    expect(diff.priceChanged).toBe(false);
  });

  it("can detect both restock and price change simultaneously", () => {
    const previous = makeSnapshot({ stockStatus: "OUT_OF_STOCK", price: 49.99 });
    const current = makeSnapshot({ stockStatus: "IN_STOCK", price: 44.99 });
    const diff = compareSnapshots(previous, current);

    expect(diff.restocked).toBe(true);
    expect(diff.priceChanged).toBe(true);
  });
});
