import axios from "axios";
import crypto from "crypto";
import { RetailerClient } from "../types/retailer";
import { ProductSnapshot, StockStatus } from "../types/snapshot";
import { Product } from "../types/product";
import { withRetry } from "../utils/retry";
import { RateLimiter } from "../utils/rateLimiter";
import { logger } from "../utils/logger";
import { env } from "../utils/env";

// Requires a Walmart Affiliate API key: https://developer.walmart.com/
const BASE_URL = "https://api.walmartlabs.com/v1/items";
const rateLimiter = new RateLimiter(3, 500);

function mapWalmartStock(item: Record<string, unknown>): StockStatus {
  if (item.availableOnline === true) return "IN_STOCK";
  if (item.availableOnline === false) return "OUT_OF_STOCK";
  const stock = String(item.stock ?? "").toLowerCase();
  if (stock === "available") return "IN_STOCK";
  if (stock === "not available" || stock === "unavailable") return "OUT_OF_STOCK";
  if (stock === "preorder") return "PREORDER";
  return "UNKNOWN";
}

export const walmartClient: RetailerClient = {
  retailerName: "WALMART",

  async fetchProduct(product: Product): Promise<ProductSnapshot> {
    if (!env.WALMART_API_KEY) {
      throw new Error("WALMART_API_KEY is not configured");
    }

    return rateLimiter.run(() =>
      withRetry(async () => {
        const { data: raw } = await axios.get(`${BASE_URL}/${product.retailerProductId}`, {
          params: { apiKey: env.WALMART_API_KEY, format: "json" },
          headers: { "User-Agent": "inventory-monitor/1.0" },
          timeout: 10000,
        });

        const rawHash = crypto.createHash("md5").update(JSON.stringify(raw)).digest("hex");
        const price: number | null = raw?.salePrice ?? raw?.msrp ?? null;
        const name: string = raw?.name ?? product.name;
        const imageUrl: string | undefined = raw?.thumbnailImage ?? product.imageUrl;
        const stockStatus = mapWalmartStock(raw as Record<string, unknown>);

        logger.info("WALMART_PRODUCT_FETCHED", {
          productId: product.id,
          itemId: product.retailerProductId,
          stockStatus,
          price,
        });

        return {
          id: `snapshot-${product.id}-${Date.now()}`,
          productId: product.id,
          retailer: "WALMART",
          name,
          price,
          currency: "USD",
          stockStatus,
          url: product.url,
          imageUrl,
          checkedAt: new Date().toISOString(),
          rawHash,
        };
      }),
    );
  },
};
