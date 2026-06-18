import { getClient } from "../retailers/retailerFactory";
import { compareSnapshots } from "./diffEngine";
import * as productRepo from "../db/productRepository";
import * as snapshotRepo from "../db/snapshotRepository";
import * as alertRepo from "../db/alertRepository";
import * as errorRepo from "../db/errorRepository";
import { alertService } from "../services/alertService";
import { healthService } from "../services/healthService";
import { logger } from "../utils/logger";

export async function pollAllProducts(): Promise<void> {
  const start = Date.now();
  logger.info("POLL_STARTED");

  const products = await productRepo.getAllActiveProducts();
  logger.info("POLL_PRODUCTS_LOADED", { count: products.length });

  healthService.setTrackedProducts(products.length);

  let checked = 0;
  let alerts = 0;
  let errors = 0;

  for (const product of products) {
    try {
      const client = getClient(product.retailer);
      const currentSnapshot = await client.fetchProduct(product);
      const previousSnapshot = await snapshotRepo.getLatestSnapshot(product.id);

      const diff = compareSnapshots(previousSnapshot, currentSnapshot);

      await snapshotRepo.saveSnapshot(currentSnapshot);
      checked++;

      if (diff.restocked || diff.wentOutOfStock || diff.priceChanged) {
        const alert = await alertService.createAlert(diff, product);

        if (await alertService.shouldSendAlert(alert)) {
          await alertService.sendDiscordAlert(alert, product, currentSnapshot);
          alerts++;
        }
      }
    } catch (err) {
      errors++;
      const message = err instanceof Error ? err.message : String(err);
      const status = (err as { response?: { status?: number } })?.response?.status;

      logger.error("POLL_PRODUCT_FAILED", {
        productId: product.id,
        retailer: product.retailer,
        error: message,
      });

      await errorRepo.savePollingError({
        id: `error-${product.id}-${Date.now()}`,
        productId: product.id,
        retailer: product.retailer,
        errorMessage: message,
        statusCode: status,
        occurredAt: new Date().toISOString(),
      });
    }
  }

  const durationMs = Date.now() - start;
  healthService.setLastPollAt(new Date().toISOString());

  logger.info("POLL_COMPLETED", { checked, alerts, errors, durationMs });
}
