import { MongoClient, Db, Collection, Document } from "mongodb";
import { env } from "../utils/env";
import { logger } from "../utils/logger";

let client: MongoClient | null = null;
let database: Db | null = null;

async function getDb(): Promise<Db> {
  if (!database) {
    client = new MongoClient(env.MONGODB_URI);
    await client.connect();
    database = client.db(env.MONGODB_DB_NAME);
  }
  return database;
}

export async function getCollection(name: string): Promise<Collection<Document>> {
  const db = await getDb();
  return db.collection(name);
}

export async function initializeDatabase(): Promise<void> {
  logger.info("DB_INIT_START");
  const db = await getDb();

  await db.collection("products").createIndex({ active: 1 });
  await db.collection("products").createIndex({ retailer: 1, active: 1 });

  await db.collection("snapshots").createIndex({ productId: 1, checkedAt: -1 });

  await db.collection("alerts").createIndex({ productId: 1, createdAt: -1 });
  await db.collection("alerts").createIndex({ createdAt: -1 });

  await db.collection("subscriptions").createIndex({ discordUserId: 1, active: 1 });
  await db.collection("subscriptions").createIndex({ productId: 1, active: 1 });

  await db.collection("pollingErrors").createIndex({ productId: 1, occurredAt: -1 });

  logger.info("DB_INIT_COMPLETE");
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    database = null;
    logger.info("DB_CLOSED");
  }
}
