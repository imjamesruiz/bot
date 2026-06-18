import { getCollection } from "./mongoClient";
import { Alert } from "../types/alert";

const COL = "alerts";
const NO_ID = { projection: { _id: 0 } };

export async function createAlert(alert: Alert): Promise<Alert> {
  const col = await getCollection(COL);
  await col.insertOne({ ...alert });
  return alert;
}

export async function getLatestAlertForProduct(productId: string): Promise<Alert | null> {
  const col = await getCollection(COL);
  return col.findOne(
    { productId },
    { ...NO_ID, sort: { createdAt: -1 } },
  ) as unknown as Alert | null;
}

export async function markAlertSent(alertId: string, _productId: string): Promise<void> {
  const col = await getCollection(COL);
  await col.updateOne(
    { id: alertId },
    { $set: { sentToDiscord: true, sentAt: new Date().toISOString() } },
  );
}

export async function getRecentAlerts(limit = 10): Promise<Alert[]> {
  const col = await getCollection(COL);
  return col
    .find({}, NO_ID)
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray() as unknown as Alert[];
}
