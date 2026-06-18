import { validateEnv } from "./utils/env";
import { logger } from "./utils/logger";
import { initializeDatabase, closeDatabase } from "./db/mongoClient";
import { startDiscordBot, stopDiscordBot } from "./bot/discordClient";
import { startScheduler, stopScheduler } from "./polling/scheduler";
import { startHealthServer } from "./services/healthService";

async function main(): Promise<void> {
  validateEnv();
  logger.info("APP_STARTING", { nodeEnv: process.env.NODE_ENV });

  await initializeDatabase();
  await startDiscordBot();

  startScheduler();
  startHealthServer();

  logger.info("APP_READY");
}

function shutdown(signal: string): void {
  logger.info("APP_SHUTDOWN", { signal });
  stopScheduler();
  Promise.all([stopDiscordBot(), closeDatabase()]).finally(() => process.exit(0));
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

main().catch((err) => {
  logger.error("APP_START_FAILED", { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
