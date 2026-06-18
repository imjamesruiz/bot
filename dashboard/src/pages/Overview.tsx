import { api, usePolling, type AlertResponse, type HealthResponse } from "../api";
import { StatusBadge } from "../components/StatusBadge";

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function formatUptime(seconds: number): string {
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

function alertDetail(alert: AlertResponse): string {
  if (alert.alertType === "PRICE_CHANGE" && alert.previousPrice != null && alert.currentPrice != null) {
    return `$${alert.previousPrice.toFixed(2)} → $${alert.currentPrice.toFixed(2)}`;
  }
  if (alert.currentStatus) return alert.currentStatus.replace(/_/g, " ");
  return "—";
}

export function Overview() {
  const { data: health, loading: hl } = usePolling<HealthResponse>(api.health);
  const { data: alerts, loading: al, error } = usePolling<AlertResponse[]>(
    () => api.alerts(10),
  );

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-title">Overview</div>
        <div className="page-subtitle">Live inventory monitoring status</div>
      </div>

      {error && <div className="error-banner">⚠️ {error} — check that the backend is running</div>}

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{hl ? "—" : (health?.trackedProducts ?? 0)}</div>
          <div className="stat-label">Products Tracked</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{al ? "—" : (alerts?.length ?? 0)}</div>
          <div className="stat-label">Recent Alerts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {hl || !health?.lastPollAt ? "—" : timeAgo(health.lastPollAt)}
          </div>
          <div className="stat-label">Last Poll</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {hl ? "—" : formatUptime(health?.uptimeSeconds ?? 0)}
          </div>
          <div className="stat-label">Uptime</div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <span className="section-title">Recent Alerts</span>
          <span className="refresh-hint">auto-refreshes every 30s</span>
        </div>

        {al ? (
          <div className="loading">Loading alerts…</div>
        ) : !alerts || alerts.length === 0 ? (
          <div className="table-wrap">
            <div className="empty">
              <div className="empty-icon">🔔</div>
              <div className="empty-text">No alerts yet — add products and start polling</div>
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
                    <td>{alertDetail(a)}</td>
                    <td className="td-mono">{timeAgo(a.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
