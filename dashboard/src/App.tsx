import { useState } from "react";
import { Overview } from "./pages/Overview";
import { Products } from "./pages/Products";
import { Alerts } from "./pages/Alerts";

type Tab = "overview" | "products" | "alerts";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "products", label: "Products" },
  { id: "alerts", label: "Alerts" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("overview");

  return (
    <>
      <nav className="nav">
        <div className="nav-brand">
          <span>📦</span>
          Inventory Monitor
        </div>
        <div className="nav-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`nav-tab ${tab === t.id ? "active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="nav-pulse" title="Polling active" />
      </nav>

      <main>
        {tab === "overview" && <Overview />}
        {tab === "products" && <Products />}
        {tab === "alerts"   && <Alerts />}
      </main>
    </>
  );
}
