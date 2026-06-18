import * as errorRepo from "../db/errorRepository";
import { logger } from "../utils/logger";

export const errorService = {
  async logPollingError(
    productId: string,
    retailer: string,
    err: unknown,
  ): Promise<void> {
    const message = err instanceof Error ? err.message : String(err);
    const statusCode = (err as { response?: { status?: number } })?.response?.status;

    logger.error("POLLING_ERROR", { productId, retailer, error: message, statusCode });

    await errorRepo.savePollingError({
      id: `error-${productId}-${Date.now()}`,
      productId,
      retailer,
      errorMessage: message,
      statusCode,
      occurredAt: new Date().toISOString(),
    });
  },
};
