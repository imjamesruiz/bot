import * as snapshotRepo from "../db/snapshotRepository";
import { ProductSnapshot } from "../types/snapshot";

export const snapshotService = {
  getLatestSnapshot(productId: string): Promise<ProductSnapshot | null> {
    return snapshotRepo.getLatestSnapshot(productId);
  },

  saveSnapshot(snapshot: ProductSnapshot): Promise<void> {
    return snapshotRepo.saveSnapshot(snapshot);
  },

  getSnapshotHistory(productId: string, limit?: number): Promise<ProductSnapshot[]> {
    return snapshotRepo.getSnapshotHistory(productId, limit);
  },
};
