import { pollAllProducts } from "./poller";
import { env } from "../utils/env";
import { logger } from "../utils/logger";

let timer: ReturnType<typeof setInterval> | null = null;
let running = false;

async function runPoll(): Promise<void> {
  if (running) {
    logger.warn("POLL_SKIPPED", { reason: "previous poll still running" });
    return;
  }
  running = true;
  try {
    await pollAllProducts();
  } finally {
    running = false;
  }
}

export function startScheduler(): void {
  if (timer) return;

  const intervalMs = env.POLL_INTERVAL_SECONDS * 1000;
  logger.info("SCHEDULER_STARTED", { intervalSeconds: env.POLL_INTERVAL_SECONDS });

  // Run immediately on startup, then on interval
  runPoll().catch((err) => logger.error("POLL_FATAL", { error: String(err) }));
  timer = setInterval(() => {
    runPoll().catch((err) => logger.error("POLL_FATAL", { error: String(err) }));
  }, intervalMs);
}

export function stopScheduler(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
    logger.info("SCHEDULER_STOPPED");
  }
}
