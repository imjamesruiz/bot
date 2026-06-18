interface Props {
  status: string;
  label?: string;
}

const LABELS: Record<string, string> = {
  IN_STOCK: "In Stock",
  OUT_OF_STOCK: "Out of Stock",
  PREORDER: "Pre-Order",
  BACKORDER: "Backorder",
  UNKNOWN: "Unknown",
  RESTOCK: "Restocked",
  PRICE_CHANGE: "Price Change",
  OUT_OF_STOCK_ALERT: "Out of Stock",
};

export function StatusBadge({ status, label }: Props) {
  const display = label ?? LABELS[status] ?? status.replace(/_/g, " ");
  return (
    <span className={`badge badge-${status}`}>
      <span className={`badge-dot dot-${status}`} />
      {display}
    </span>
  );
}
