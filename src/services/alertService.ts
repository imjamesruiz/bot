import { v4 as uuidv4 } from "uuid";
import * as alertRepo from "../db/alertRepository";
import { sendDiscordAlert as dispatchDiscordAlert } from "../bot/notifications/sendDiscordAlert";
import { Alert, AlertType } from "../types/alert";
import { ProductDiff } from "../types/retailer";
import { Product } from "../types/product";
import { ProductSnapshot } from "../types/snapshot";
import { logger } from "../utils/logger";

export const alertService = {
  async createAlert(diff: ProductDiff, product: Product): Promise<Alert> {
    let alertType: AlertType;
    if (diff.restocked) alertType = "RESTOCK";
    else if (diff.wentOutOfStock) alertType = "OUT_OF_STOCK";
    else alertType = "PRICE_CHANGE";

    const alert: Alert = {
      id: uuidv4(),
      productId: diff.productId,
      retailer: product.retailer,
      alertType,
      previousStatus: diff.previousStatus,
      currentStatus: diff.currentStatus,
      previousPrice: diff.previousPrice,
      currentPrice: diff.currentPrice,
      sentToDiscord: false,
      createdAt: new Date().toISOString(),
    };

    return alertRepo.createAlert(alert);
  },

  async shouldSendAlert(alert: Alert): Promise<boolean> {
    if (alert.alertType !== "RESTOCK") return true;

    // Deduplicate: don't re-alert while the product is still in stock from a previous alert
    const latest = await alertRepo.getLatestAlertForProduct(alert.productId);
    if (
      latest &&
      latest.id !== alert.id &&
      latest.alertType === "RESTOCK" &&
      latest.currentStatus === "IN_STOCK"
    ) {
      logger.info("ALERT_DEDUPED", { productId: alert.productId, latestAlertId: latest.id });
      return false;
    }

    return true;
  },

  async sendDiscordAlert(
    alert: Alert,
    product: Product,
    snapshot: ProductSnapshot,
  ): Promise<void> {
    try {
      await dispatchDiscordAlert(alert, product, snapshot);
      await alertRepo.markAlertSent(alert.id, alert.productId);

      logger.info("ALERT_SENT", {
        alertId: alert.id,
        productId: alert.productId,
        alertType: alert.alertType,
      });
    } catch (err) {
      logger.error("ALERT_SEND_FAILED", {
        alertId: alert.id,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  },
};
