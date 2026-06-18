import { getCollection } from "./mongoClient";
import { ProductSnapshot } from "../types/snapshot";

const COL = "snapshots";
const NO_ID = { projection: { _id: 0 } };

export async function getLatestSnapshot(productId: string): Promise<ProductSnapshot | null> {
  const col = await getCollection(COL);
  return col.findOne(
    { productId },
    { ...NO_ID, sort: { checkedAt: -1 } },
  ) as unknown as ProductSnapshot | null;
}

export async function saveSnapshot(snapshot: ProductSnapshot): Promise<void> {
  const col = await getCollection(COL);
  await col.insertOne({ ...snapshot });
}

export async function getSnapshotHistory(
  productId: string,
  limit = 100,
): Promise<ProductSnapshot[]> {
  const col = await getCollection(COL);
  return col
    .find({ productId }, NO_ID)
    .sort({ checkedAt: -1 })
    .limit(limit)
    .toArray() as unknown as ProductSnapshot[];
}
