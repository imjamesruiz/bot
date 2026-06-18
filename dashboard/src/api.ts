import { useEffect, useRef, useState } from "react";

export interface HealthResponse {
  status: string;
  lastPollAt: string | null;
  trackedProducts: number;
  uptimeSeconds: number;
}

export interface SnapshotSummary {
  stockStatus: string;
  price: number | null;
  checkedAt: string;
}

export interface ProductResponse {
  id: string;
  name: string;
  retailer: string;
  url: string;
  imageUrl?: string;
  category: string;
  active: boolean;
  latestSnapshot: SnapshotSummary | null;
}

export interface AlertResponse {
  id: string;
  productId: string;
  retailer: string;
  alertType: "RESTOCK" | "OUT_OF_STOCK" | "PRICE_CHANGE";
  currentStatus?: string;
  previousStatus?: string;
  previousPrice?: number | null;
  currentPrice?: number | null;
  sentToDiscord: boolean;
  createdAt: string;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${path}`);
  return res.json() as Promise<T>;
}

export const api = {
  health: () => get<HealthResponse>("/health"),
  products: () => get<ProductResponse[]>("/api/products"),
  alerts: (limit = 50) => get<AlertResponse[]>(`/api/alerts?limit=${limit}`),
};

export function usePolling<T>(
  fetcher: () => Promise<T>,
  intervalMs = 30_000,
): { data: T | null; loading: boolean; error: string | null } {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const result = await fetcherRef.current();
        if (mounted) {
          setData(result);
          setLoading(false);
          setError(null);
        }
      } catch (e) {
        if (mounted) {
          setError(e instanceof Error ? e.message : String(e));
          setLoading(false);
        }
      }
    };

    load();
    const id = setInterval(load, intervalMs);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return { data, loading, error };
}
