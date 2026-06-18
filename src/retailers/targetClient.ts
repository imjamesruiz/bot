import axios from "axios";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";
import { RetailerClient } from "../types/retailer";
import { ProductSnapshot, StockStatus } from "../types/snapshot";
import { Product } from "../types/product";
import { withRetry } from "../utils/retry";
import { RateLimiter } from "../utils/rateLimiter";
import { logger } from "../utils/logger";
import { env } from "../utils/env";

const rateLimiter = new RateLimiter(3, 500);

const REDSKY_URL =
  "https://redsky.target.com/redsky_aggregations/v1/web/pdp_client_v1";
const REDSKY_KEY = "ff457966e64d5e877fdbad070f276d18ecec4a01";

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "application/json",
  "Accept-Language": "en-US,en;q=0.9",
  Referer: "https://www.target.com/",
};

function mapAvailability(status: string | undefined): StockStatus {
  if (!status) return "UNKNOWN";
  const s = status.toUpperCase();
  if (s === "AVAILABLE" || s === "IN_STOCK") return "IN_STOCK";
  if (s === "UNAVAILABLE" || s === "OUT_OF_STOCK" || s === "NOT_AVAILABLE") return "OUT_OF_STOCK";
  if (s === "PREORDER") return "PREORDER";
  if (s === "BACKORDER") return "BACKORDER";
  return "UNKNOWN";
}

export const targetClient: RetailerClient = {
  retailerName: "TARGET",

  async fetchProduct(product: Product): Promise<ProductSnapshot> {
    return rateLimiter.run(() =>
      withRetry(async () => {
        const visitorId = uuidv4().replace(/-/g, "").substring(0, 32).toUpperCase();

        const { data: raw } = await axios.get(REDSKY_URL, {
          params: {
            key: REDSKY_KEY,
            tcin: product.retailerProductId,
            pricing_store_id: env.TARGET_STORE_ID,
            visitor_id: visitorId,
            channel: "WEB",
            page: `/p/${product.retailerProductId}`,
          },
          headers: HEADERS,
          timeout: 10000,
        });

        const p = raw?.data?.product;
        if (!p) throw new Error(`Target: no product data for TCIN ${product.retailerProductId}`);

        const rawHash = crypto.createHash("md5").update(JSON.stringify(raw)).digest("hex");
        const price: number | null = p?.price?.current_retail ?? null;
        const availStr: string | undefined = p?.available_to_promise?.availability;
        const quantity: number | null =
          p?.available_to_promise?.available_to_promise_quantity ?? null;
        const name: string = p?.item?.product_description?.title ?? product.name;
        const imageUrl: string | undefined =
          p?.item?.enrichment?.images?.primary_image_url ?? product.imageUrl;
        const stockStatus = mapAvailability(availStr);

        logger.info("TARGET_PRODUCT_FETCHED", {
          productId: product.id,
          tcin: product.retailerProductId,
          stockStatus,
          price,
        });

        return {
          id: `snapshot-${product.id}-${Date.now()}`,
          productId: product.id,
          retailer: "TARGET",
          name,
          price,
          currency: "USD",
          stockStatus,
          availableQuantity: quantity,
          url: product.url,
          imageUrl,
          checkedAt: new Date().toISOString(),
          rawHash,
        };
      }),
    );
  },
};
