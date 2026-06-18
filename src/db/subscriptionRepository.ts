import { v4 as uuidv4 } from "uuid";
import { getCollection } from "./mongoClient";
import { Subscription } from "../types/retailer";

const COL = "subscriptions";
const NO_ID = { projection: { _id: 0 } };

export async function createSubscription(
  discordUserId: string,
  discordChannelId: string,
  productId?: string,
): Promise<Subscription> {
  const col = await getCollection(COL);
  const subscription: Subscription = {
    id: uuidv4(),
    discordUserId,
    discordChannelId,
    productId,
    active: true,
    createdAt: new Date().toISOString(),
  };
  await col.insertOne({ ...subscription });
  return subscription;
}

export async function getSubscriptionsByProduct(productId: string): Promise<Subscription[]> {
  const col = await getCollection(COL);
  return col
    .find({ productId, active: true }, NO_ID)
    .toArray() as unknown as Subscription[];
}

export async function getUserSubscriptions(discordUserId: string): Promise<Subscription[]> {
  const col = await getCollection(COL);
  return col
    .find({ discordUserId, active: true }, NO_ID)
    .toArray() as unknown as Subscription[];
}

export async function deleteSubscription(
  discordUserId: string,
  productId: string,
): Promise<boolean> {
  const col = await getCollection(COL);
  const result = await col.updateOne(
    { discordUserId, productId, active: true },
    { $set: { active: false } },
  );
  return result.matchedCount > 0;
}
