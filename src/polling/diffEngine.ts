import { ProductSnapshot } from "../types/snapshot";
import { ProductDiff } from "../types/retailer";

export function compareSnapshots(
  previous: ProductSnapshot | null,
  current: ProductSnapshot,
): ProductDiff {
  if (!previous) {
    // First time seeing this product — save but don't alert
    return {
      productId: current.productId,
      restocked: false,
      wentOutOfStock: false,
      priceChanged: false,
      currentSnapshot: current,
    };
  }

  const restocked =
    previous.stockStatus !== "IN_STOCK" && current.stockStatus === "IN_STOCK";

  const wentOutOfStock =
    previous.stockStatus === "IN_STOCK" && current.stockStatus === "OUT_OF_STOCK";

  const priceChanged =
    previous.price !== null && current.price !== null && previous.price !== current.price;

  return {
    productId: current.productId,
    restocked,
    wentOutOfStock,
    priceChanged,
    previousPrice: previous.price,
    currentPrice: current.price,
    previousStatus: previous.stockStatus,
    currentStatus: current.stockStatus,
    currentSnapshot: current,
  };
}
