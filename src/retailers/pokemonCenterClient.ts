import axios from "axios";
import crypto from "crypto";
import { RetailerClient } from "../types/retailer";
import { ProductSnapshot, StockStatus } from "../types/snapshot";
import { Product } from "../types/product";
import { withRetry } from "../utils/retry";
import { RateLimiter } from "../utils/rateLimiter";
import { logger } from "../utils/logger";

// Pokémon Center runs on Shopify; uses the public product JSON endpoint.
// The retailerProductId should be the product handle (slug) from the URL.
const BASE_URL = "https://www.pokemoncenter.com/products";
const rateLimiter = new RateLimiter(2, 1000);

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "application/json",
  Referer: "https://www.pokemoncenter.com/",
};

function mapShopifyAvailability(available: boolean | undefined): StockStatus {
  if (available === true) return "IN_STOCK";
  if (available === false) return "OUT_OF_STOCK";
  return "UNKNOWN";
}

export const pokemonCenterClient: RetailerClient = {
  retailerName: "POKEMON_CENTER",

  async fetchProduct(product: Product): Promise<ProductSnapshot> {
    return rateLimiter.run(() =>
      withRetry(async () => {
        const { data: raw } = await axios.get(
          `${BASE_URL}/${product.retailerProductId}.json`,
          { headers: HEADERS, timeout: 10000 },
        );

        const shopifyProduct = raw?.product;
        if (!shopifyProduct) {
          throw new Error(
            `PokémonCenter: no data for handle ${product.retailerProductId}`,
          );
        }

        const rawHash = crypto.createHash("md5").update(JSON.stringify(raw)).digest("hex");

        const firstVariant = shopifyProduct?.variants?.[0];
        const price: number | null = firstVariant?.price
          ? parseFloat(firstVariant.price)
          : null;
        const available: boolean | undefined = firstVariant?.available;
        const name: string = shopifyProduct?.title ?? product.name;
        const imageUrl: string | undefined =
          shopifyProduct?.images?.[0]?.src ?? product.imageUrl;
        const stockStatus = mapShopifyAvailability(available);

        logger.info("POKEMON_CENTER_PRODUCT_FETCHED", {
          productId: product.id,
          handle: product.retailerProductId,
          stockStatus,
          price,
        });

        return {
          id: `snapshot-${product.id}-${Date.now()}`,
          productId: product.id,
          retailer: "POKEMON_CENTER",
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
