import express from "express";
import path from "path";
import { apiRouter } from "../api/router";
import { env } from "../utils/env";
import { logger } from "../utils/logger";

const startTime = Date.now();

const state = {
  lastPollAt: null as string | null,
  trackedProducts: 0,
};

export const healthService = {
  setLastPollAt(ts: string): void {
    state.lastPollAt = ts;
  },

  setTrackedProducts(count: number): void {
    state.trackedProducts = count;
  },

  getStatus() {
    return {
      status: "ok",
      lastPollAt: state.lastPollAt,
      trackedProducts: state.trackedProducts,
      uptimeSeconds: Math.floor((Date.now() - startTime) / 1000),
    };
  },
};

export function startHealthServer(): void {
  const app = express();
  app.use(express.json());

  // Allow Vite dev server to call the API during local development
  if (env.NODE_ENV !== "production") {
    app.use((_req, res, next) => {
      res.header("Access-Control-Allow-Origin", "*");
      res.header("Access-Control-Allow-Headers", "Content-Type");
      res.header("Access-Control-Allow-Methods", "GET, OPTIONS");
      next();
    });
  }

  app.get("/health", (_req, res) => {
    res.json(healthService.getStatus());
  });

  app.use("/api", apiRouter);

  // Serve the built React dashboard in production
  if (env.NODE_ENV === "production") {
    const dashboardDist = path.resolve(__dirname, "../../dashboard/dist");
    app.use(express.static(dashboardDist));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(dashboardDist, "index.html"));
    });
  }

  app.listen(env.PORT, () => {
    logger.info("SERVER_STARTED", { port: env.PORT, env: env.NODE_ENV });
  });
}
