/**
 * Delivery catalog acceptance for this store's catalog id.
 * A non-empty, well-formed, priced payload for this store is the menu.
 * A 50-product floor was rejecting the live 49-product catalog.
 * Version ids and import times are not store signals.
 * A failed or unusable read keeps the last good menu, then the shipped snapshot.
 */

export const DELIVERY_CATALOG_STORE_ID = "MK";
export const DELIVERY_CATALOG_URL = "https://milestone-1-demo.vercel.app/api/catalog?store=MK";

export type DeliveryMenuProduct = {
  publicProductId: string;
  name: string;
  tier: string;
  category: string;
  strain: string;
  thc: string;
  effects: string[];
  description: string | null;
  images: string[];
  priceOptions: { key: string; label: string; price: number }[];
  offers?: { kind: "prime_time" | "multi_ounce"; quantity?: number; price?: number; bonus?: string; perUnitPrice?: number; totalPrice?: number }[];
};

export type DeliveryMenuSnapshot = { products: DeliveryMenuProduct[]; importedAt: string };

export type DeliveryMenuSource = "live" | "saved" | "snapshot";

export type ResolvedDeliveryMenu = {
  products: DeliveryMenuProduct[];
  importedAt: string;
  saved: DeliveryMenuSnapshot | null;
  source: DeliveryMenuSource;
};

/** Priced rows only. Same identity fields the page already required, without a count floor. */
export function pricedDeliveryProducts(raw: unknown): DeliveryMenuProduct[] {
  if (!Array.isArray(raw)) return [];
  const products: DeliveryMenuProduct[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const product = entry as DeliveryMenuProduct;
    if (typeof product.publicProductId !== "string" || product.publicProductId.length === 0) continue;
    if (typeof product.name !== "string" || product.name.trim().length === 0) continue;
    if (typeof product.tier !== "string" || product.tier.trim().length === 0) continue;
    if (!Array.isArray(product.images)) continue;
    if (!Array.isArray(product.priceOptions)) continue;
    const priced = product.priceOptions.some((option) => {
      if (!option || typeof option !== "object") return false;
      const label = String(option.label ?? "").trim();
      const price = Number(option.price);
      return label.length > 0 && Number.isFinite(price) && price > 0;
    });
    if (!priced) continue;
    products.push(product);
  }
  return products;
}

/** Live products for this store, or null when this payload cannot be shown. */
export function liveDeliveryProducts(status: number, data: Record<string, unknown> | null, storeId = DELIVERY_CATALOG_STORE_ID): DeliveryMenuProduct[] | null {
  if (!data || data.code === "STORE_NOT_FOUND" || status < 200 || status >= 300 || data.ok === false) return null;
  if (data.storeId !== storeId) return null;
  const products = pricedDeliveryProducts(data.products);
  if (products.length === 0) return null;
  return products;
}

function menuOf(snapshot: DeliveryMenuSnapshot, source: DeliveryMenuSource, saved: DeliveryMenuSnapshot | null): ResolvedDeliveryMenu {
  return { products: snapshot.products, importedAt: snapshot.importedAt, saved, source };
}

/**
 * One catalog response decides the menu.
 * Any non-empty priced list for this store id is the menu.
 * A bad response keeps the previous menu, then the shipped snapshot.
 */
export function resolveDeliveryCatalog(input: {
  status: number;
  data: Record<string, unknown> | null;
  storeId: string;
  saved: DeliveryMenuSnapshot | null;
  snapshot: DeliveryMenuSnapshot;
}): ResolvedDeliveryMenu {
  const saved = input.saved && input.saved.products.length > 0 ? input.saved : null;
  const fallback = saved ?? input.snapshot;
  const fallbackSource: DeliveryMenuSource = saved ? "saved" : "snapshot";
  const live = liveDeliveryProducts(input.status, input.data, input.storeId);
  if (!live) return menuOf(fallback, fallbackSource, saved);
  const next: DeliveryMenuSnapshot = { products: live, importedAt: String(input.data?.importedAt || "") };
  return menuOf(next, "live", next);
}
