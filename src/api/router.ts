import { Router } from "express";
import * as productRepo from "../db/productRepository";
import * as alertRepo from "../db/alertRepository";
import * as snapshotRepo from "../db/snapshotRepository";

const router = Router();

router.get("/products", async (_req, res) => {
  try {
    const products = await productRepo.getAllActiveProducts();
    const snapshots = await Promise.all(
      products.map((p) => snapshotRepo.getLatestSnapshot(p.id).catch(() => null)),
    );
    res.json(products.map((p, i) => ({ ...p, latestSnapshot: snapshots[i] ?? null })));
  } catch {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

router.get("/alerts", async (req, res) => {
  try {
    const limit = Math.min(parseInt(String(req.query.limit ?? "50"), 10), 200);
    const alerts = await alertRepo.getRecentAlerts(limit);
    res.json(alerts);
  } catch {
    res.status(500).json({ error: "Failed to fetch alerts" });
  }
});

export { router as apiRouter };
