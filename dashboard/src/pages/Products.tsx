import { api, usePolling, type ProductResponse } from "../api";
import { StatusBadge } from "../components/StatusBadge";

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function stockSort(a: ProductResponse, b: ProductResponse): number {
  const order: Record<string, number> = { IN_STOCK: 0, PREORDER: 1, BACKORDER: 2, UNKNOWN: 3, OUT_OF_STOCK: 4 };
  const sa = order[a.latestSnapshot?.stockStatus ?? "UNKNOWN"] ?? 3;
  const sb = order[b.latestSnapshot?.stockStatus ?? "UNKNOWN"] ?? 3;
  return sa - sb;
}

export function Products() {
  const { data: products, loading, error } = usePolling<ProductResponse[]>(api.products);

  const sorted = products ? [...products].sort(stockSort) : [];
  const inStock = sorted.filter((p) => p.latestSnapshot?.stockStatus === "IN_STOCK").length;

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Products</div>
        <div className="page-subtitle">
          {products
            ? `${products.length} tracked — ${inStock} in stock`
            : "Loading…"}
        </div>
      </div>

      {error && <div className="error-banner">⚠️ {error}</div>}

      {loading ? (
        <div className="loading">Loading products…</div>
      ) : sorted.length === 0 ? (
        <div className="table-wrap">
          <div className="empty">
            <div className="empty-icon">📦</div>
            <div className="empty-text">
              No products tracked yet.{" "}
              <a
                href="https://github.com#adding-products"
                className="td-link"
                target="_blank"
                rel="noreferrer"
              >
                Seed products
              </a>{" "}
              to get started.
            </div>
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Product</th>
                <th>Retailer</th>
                <th>Price</th>
                <th>Last Checked</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => {
                const snap = p.latestSnapshot;
                return (
                  <tr key={p.id}>
                    <td>
                      <StatusBadge status={snap?.stockStatus ?? "UNKNOWN"} />
                    </td>
                    <td className="td-main">{p.name}</td>
                    <td>
                      <span className="retailer-tag">{p.retailer.replace("_", " ")}</span>
                    </td>
                    <td>
                      {snap?.price != null ? `$${snap.price.toFixed(2)}` : "—"}
                    </td>
                    <td className="td-mono">
                      {snap ? timeAgo(snap.checkedAt) : "Never"}
                    </td>
                    <td>
                      <a href={p.url} target="_blank" rel="noreferrer" className="td-link">
                        View ↗
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
