export type StockStatus =
  | "IN_STOCK"
  | "OUT_OF_STOCK"
  | "PREORDER"
  | "BACKORDER"
  | "UNKNOWN";

export interface ProductSnapshot {
  id: string;
  productId: string;
  retailer: string;
  name: string;
  price: number | null;
  currency: "USD";
  stockStatus: StockStatus;
  availableQuantity?: number | null;
  url: string;
  imageUrl?: string;
  checkedAt: string;
  rawHash: string;
}
