import axios from "axios";
import crypto from "crypto";
import { RetailerClient } from "../types/retailer";
import { ProductSnapshot, StockStatus } from "../types/snapshot";
import { Product } from "../types/product";
import { withRetry } from "../utils/retry";
import { RateLimiter } from "../utils/rateLimiter";
import { logger } from "../utils/logger";

// GameStop has no official public API.
// Uses the unofficial product detail endpoint their site calls internally.
// retailerProductId should be the numeric SKU (e.g. "228517").
const BASE_URL = "https://www.gamestop.com/api/2.0/page/product";
const rateLimiter = new RateLimiter(2, 1000);

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "application/json",
  Referer: "https://www.gamestop.com/",
};

function mapGameStopStock(data: Record<string, unknown>): StockStatus {
  const availability = data?.availability as Record<string, unknown> | undefined;
  if (availability?.isInStock === true) return "IN_STOCK";
  if (availability?.isInStock === false) return "OUT_OF_STOCK";
  if (availability?.isPreOrder === true) return "PREORDER";
  return "UNKNOWN";
}

export const gamestopClient: RetailerClient = {
  retailerName: "GAMESTOP",

  async fetchProduct(product: Product): Promise<ProductSnapshot> {
    return rateLimiter.run(() =>
      withRetry(async () => {
        const { data: raw } = await axios.get(BASE_URL, {
          params: { sku: product.retailerProductId },
          headers: HEADERS,
          timeout: 10000,
        });

        const rawHash = crypto.createHash("md5").update(JSON.stringify(raw)).digest("hex");

        const price: number | null = raw?.pricing?.salePrice ?? raw?.pricing?.listPrice ?? null;
        const name: string = raw?.productName ?? product.name;
        const imageUrl: string | undefined = raw?.images?.[0]?.url ?? product.imageUrl;
        const stockStatus = mapGameStopStock(raw as Record<string, unknown>);

        logger.info("GAMESTOP_PRODUCT_FETCHED", {
          productId: product.id,
          sku: product.retailerProductId,
          stockStatus,
          price,
        });

        return {
          id: `snapshot-${product.id}-${Date.now()}`,
          productId: product.id,
          retailer: "GAMESTOP",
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
