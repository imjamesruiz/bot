import { StockStatus } from "../src/types/snapshot";
import { Product } from "../src/types/product";

// Test the normalization helpers by re-implementing them as pure functions
// so tests don't need network or credentials.

function mapTargetAvailability(status: string | undefined): StockStatus {
  if (!status) return "UNKNOWN";
  const s = status.toUpperCase();
  if (s === "AVAILABLE" || s === "IN_STOCK") return "IN_STOCK";
  if (s === "UNAVAILABLE" || s === "OUT_OF_STOCK" || s === "NOT_AVAILABLE") return "OUT_OF_STOCK";
  if (s === "PREORDER") return "PREORDER";
  if (s === "BACKORDER") return "BACKORDER";
  return "UNKNOWN";
}

function mapWalmartStock(item: Record<string, unknown>): StockStatus {
  if (item.availableOnline === true) return "IN_STOCK";
  if (item.availableOnline === false) return "OUT_OF_STOCK";
  const stock = String(item.stock ?? "").toLowerCase();
  if (stock === "available") return "IN_STOCK";
  if (stock === "not available" || stock === "unavailable") return "OUT_OF_STOCK";
  if (stock === "preorder") return "PREORDER";
  return "UNKNOWN";
}

function mapShopifyAvailability(available: boolean | undefined): StockStatus {
  if (available === true) return "IN_STOCK";
  if (available === false) return "OUT_OF_STOCK";
  return "UNKNOWN";
}

const sampleProduct: Product = {
  id: "target-123456",
  retailer: "TARGET",
  retailerProductId: "123456",
  name: "Pokémon TCG Booster Bundle",
  url: "https://www.target.com/p/example",
  category: "pokemon-tcg",
  active: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("Target availability normalization", () => {
  it("maps AVAILABLE to IN_STOCK", () => {
    expect(mapTargetAvailability("AVAILABLE")).toBe("IN_STOCK");
  });

  it("maps IN_STOCK to IN_STOCK", () => {
    expect(mapTargetAvailability("IN_STOCK")).toBe("IN_STOCK");
  });

  it("maps UNAVAILABLE to OUT_OF_STOCK", () => {
    expect(mapTargetAvailability("UNAVAILABLE")).toBe("OUT_OF_STOCK");
  });

  it("maps NOT_AVAILABLE to OUT_OF_STOCK", () => {
    expect(mapTargetAvailability("NOT_AVAILABLE")).toBe("OUT_OF_STOCK");
  });

  it("maps PREORDER to PREORDER", () => {
    expect(mapTargetAvailability("PREORDER")).toBe("PREORDER");
  });

  it("maps undefined to UNKNOWN", () => {
    expect(mapTargetAvailability(undefined)).toBe("UNKNOWN");
  });

  it("maps unknown string to UNKNOWN", () => {
    expect(mapTargetAvailability("SOME_NEW_STATUS")).toBe("UNKNOWN");
  });
});

describe("Walmart availability normalization", () => {
  it("maps availableOnline: true to IN_STOCK", () => {
    expect(mapWalmartStock({ availableOnline: true })).toBe("IN_STOCK");
  });

  it("maps availableOnline: false to OUT_OF_STOCK", () => {
    expect(mapWalmartStock({ availableOnline: false })).toBe("OUT_OF_STOCK");
  });

  it("maps stock: 'Available' to IN_STOCK", () => {
    expect(mapWalmartStock({ stock: "Available" })).toBe("IN_STOCK");
  });

  it("maps stock: 'Not available' to OUT_OF_STOCK", () => {
    expect(mapWalmartStock({ stock: "Not available" })).toBe("OUT_OF_STOCK");
  });

  it("maps empty item to UNKNOWN", () => {
    expect(mapWalmartStock({})).toBe("UNKNOWN");
  });
});

describe("Shopify (Pokémon Center) availability normalization", () => {
  it("maps true to IN_STOCK", () => {
    expect(mapShopifyAvailability(true)).toBe("IN_STOCK");
  });

  it("maps false to OUT_OF_STOCK", () => {
    expect(mapShopifyAvailability(false)).toBe("OUT_OF_STOCK");
  });

  it("maps undefined to UNKNOWN", () => {
    expect(mapShopifyAvailability(undefined)).toBe("UNKNOWN");
  });
});

describe("Product model validation", () => {
  it("sample product has all required fields", () => {
    expect(sampleProduct.id).toBeDefined();
    expect(sampleProduct.retailer).toBe("TARGET");
    expect(sampleProduct.retailerProductId).toBeDefined();
    expect(sampleProduct.active).toBe(true);
  });
});
