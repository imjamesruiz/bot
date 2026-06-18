import { api, usePolling, type AlertResponse } from "../api";
import { StatusBadge } from "../components/StatusBadge";

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

function PriceDetail({ alert }: { alert: AlertResponse }) {
  if (
    alert.alertType === "PRICE_CHANGE" &&
    alert.previousPrice != null &&
    alert.currentPrice != null
  ) {
    return (
      <span>
        <span className="price-old">${alert.previousPrice.toFixed(2)}</span>
        <span className="price-new">${alert.currentPrice.toFixed(2)}</span>
      </span>
    );
  }
  if (alert.currentPrice != null) return <span>${alert.currentPrice.toFixed(2)}</span>;
  if (alert.currentStatus) return <span>{alert.currentStatus.replace(/_/g, " ")}</span>;
  return <span>—</span>;
}

export function Alerts() {
  const { data: alerts, loading, error } = usePolling<AlertResponse[]>(
    () => api.alerts(100),
  );

  const restocks = alerts?.filter((a) => a.alertType === "RESTOCK").length ?? 0;
  const priceChanges = alerts?.filter((a) => a.alertType === "PRICE_CHANGE").length ?? 0;

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Alert History</div>
        <div className="page-subtitle">
          {alerts
            ? `${alerts.length} alerts — ${restocks} restocks, ${priceChanges} price changes`
            : "Loading…"}
        </div>
      </div>

      {error && <div className="error-banner">⚠️ {error}</div>}

      {loading ? (
        <div className="loading">Loading alerts…</div>
      ) : !alerts || alerts.length === 0 ? (
        <div className="table-wrap">
          <div className="empty">
            <div className="empty-icon">🔔</div>
            <div className="empty-text">No alerts have been sent yet</div>
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Product ID</th>
                <th>Retailer</th>
                <th>Detail</th>
                <th>Discord</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((a) => (
                <tr key={a.id} className={`alert-row-${a.alertType}`}>
                  <td>
                    <StatusBadge
                      status={a.alertType}
                      label={
                        a.alertType === "RESTOCK"
                          ? "Restocked"
                          : a.alertType === "OUT_OF_STOCK"
                          ? "Out of Stock"
                          : "Price Change"
                      }
                    />
                  </td>
                  <td className="td-mono">{a.productId}</td>
                  <td>
                    <span className="retailer-tag">{a.retailer.replace("_", " ")}</span>
                  </td>
                  <td>
                    <PriceDetail alert={a} />
                  </td>
                  <td>{a.sentToDiscord ? "✅" : "⏳"}</td>
                  <td className="td-mono">{timeAgo(a.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
