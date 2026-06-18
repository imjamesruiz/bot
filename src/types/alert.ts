import { StockStatus } from "./snapshot";

export type AlertType = "RESTOCK" | "OUT_OF_STOCK" | "PRICE_CHANGE";

export interface Alert {
  id: string;
  productId: string;
  retailer: string;
  alertType: AlertType;
  previousStatus?: StockStatus;
  currentStatus?: StockStatus;
  previousPrice?: number | null;
  currentPrice?: number | null;
  sentToDiscord: boolean;
  sentAt?: string;
  createdAt: string;
}

export interface PollingError {
  id: string;
  productId: string;
  retailer: string;
  errorMessage: string;
  statusCode?: number;
  occurredAt: string;
}
