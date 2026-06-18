import { getCollection } from "./mongoClient";
import { PollingError } from "../types/alert";

const COL = "pollingErrors";
const NO_ID = { projection: { _id: 0 } };

export async function savePollingError(error: PollingError): Promise<void> {
  const col = await getCollection(COL);
  await col.insertOne({ ...error });
}

export async function getRecentErrors(productId: string, limit = 20): Promise<PollingError[]> {
  const col = await getCollection(COL);
  return col
    .find({ productId }, NO_ID)
    .sort({ occurredAt: -1 })
    .limit(limit)
    .toArray() as unknown as PollingError[];
}
