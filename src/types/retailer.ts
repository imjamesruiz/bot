import { Product } from "./product";
import { ProductSnapshot, StockStatus } from "./snapshot";

export interface RetailerClient {
  retailerName: string;
  fetchProduct(product: Product): Promise<ProductSnapshot>;
}

export interface ProductDiff {
  productId: string;
  restocked: boolean;
  wentOutOfStock: boolean;
  priceChanged: boolean;
  previousPrice?: number | null;
  currentPrice?: number | null;
  previousStatus?: StockStatus;
  currentStatus?: StockStatus;
  currentSnapshot: ProductSnapshot;
}

export interface Subscription {
  id: string;
  discordUserId: string;
  discordChannelId: string;
  productId?: string;
  retailer?: string;
  category?: string;
  active: boolean;
  createdAt: string;
}
