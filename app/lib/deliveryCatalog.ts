import snapshotFile from "../delivery/delivery-menu.json";
import {
  DELIVERY_CATALOG_STORE_ID,
  DELIVERY_CATALOG_URL,
  pricedDeliveryProducts,
  resolveDeliveryCatalog,
  type DeliveryMenuProduct,
  type DeliveryMenuSnapshot,
} from "./deliveryCatalogParse";

/**
 * Server read of this store's delivery catalog.
 * The parsed menu is remembered in this process. A failed or unusable read
 * serves that copy, then the shipped snapshot. It does not replace the menu
 * with an unavailable notice.
 */
const memory = globalThis as typeof globalThis & { __mkcDeliveryLastGood?: DeliveryMenuSnapshot };

export function shippedDeliveryMenu(): DeliveryMenuSnapshot {
  const record = snapshotFile as { storeId?: string; importedAt?: string; products?: unknown };
  if (record.storeId !== DELIVERY_CATALOG_STORE_ID) return { products: [], importedAt: "" };
  return { products: pricedDeliveryProducts(record.products), importedAt: String(record.importedAt || "") };
}

function readSaved(): DeliveryMenuSnapshot | null {
  const saved = memory.__mkcDeliveryLastGood;
  return saved && saved.products.length > 0 ? saved : null;
}

export async function getDeliveryCatalog(): Promise<DeliveryMenuProduct[]> {
  const snapshot = shippedDeliveryMenu();
  let status = 0;
  let data: Record<string, unknown> | null = null;
  try {
    const response = await fetch(DELIVERY_CATALOG_URL, { next: { revalidate: 300 }, signal: AbortSignal.timeout(15000) });
    status = response.status;
    const text = await response.text();
    try { data = JSON.parse(text) as Record<string, unknown>; } catch { data = null; }
  } catch {
    return (readSaved() ?? snapshot).products;
  }
  const decided = resolveDeliveryCatalog({ status, data, storeId: DELIVERY_CATALOG_STORE_ID, saved: readSaved(), snapshot });
  if (decided.source === "live" && decided.saved) memory.__mkcDeliveryLastGood = decided.saved;
  return decided.products;
}
