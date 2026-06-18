import { CosmosClient, Database, Container } from "@azure/cosmos";
import { env } from "../utils/env";
import { logger } from "../utils/logger";

let client: CosmosClient | null = null;
let database: Database | null = null;

const CONTAINERS = {
  products: { id: "products", partitionKey: "/retailer" },
  snapshots: { id: "snapshots", partitionKey: "/productId" },
  subscriptions: { id: "subscriptions", partitionKey: "/discordUserId" },
  alerts: { id: "alerts", partitionKey: "/productId" },
  pollingErrors: { id: "pollingErrors", partitionKey: "/productId" },
} as const;

export type ContainerName = keyof typeof CONTAINERS;

export function getCosmosClient(): CosmosClient {
  if (!client) {
    client = new CosmosClient({ endpoint: env.COSMOS_DB_ENDPOINT, key: env.COSMOS_DB_KEY });
  }
  return client;
}

export async function getDatabase(): Promise<Database> {
  if (!database) {
    const { database: db } = await getCosmosClient().databases.createIfNotExists({
      id: env.COSMOS_DB_DATABASE_NAME,
    });
    database = db;
  }
  return database;
}

export async function getContainer(name: ContainerName): Promise<Container> {
  const db = await getDatabase();
  const config = CONTAINERS[name];
  const { container } = await db.containers.createIfNotExists({
    id: config.id,
    partitionKey: { paths: [config.partitionKey] },
  });
  return container;
}

export async function initializeDatabase(): Promise<void> {
  logger.info("DB_INIT_START");
  for (const name of Object.keys(CONTAINERS) as ContainerName[]) {
    await getContainer(name);
    logger.info("DB_CONTAINER_READY", { container: name });
  }
  logger.info("DB_INIT_COMPLETE");
}
