import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  pricedDeliveryProducts,
  resolveDeliveryCatalog,
  type DeliveryMenuSnapshot,
} from "../app/lib/deliveryCatalogParse.ts";

const STORE = "MK";

function product(id: string) {
  return {
    publicProductId: id,
    name: `Strain ${id}`,
    tier: "Exotics",
    category: "Indica",
    strain: "Indica",
    thc: "30%",
    effects: ["Calm"],
    description: null,
    images: [`https://athena-cannabis-images.vercel.app/products/delivery/v1/${id}.webp`],
    priceOptions: [{ key: "weight_28g", label: "28g", price: 100 }],
  };
}

function catalog(count: number, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    ok: true,
    storeId: STORE,
    versionId: "fl-20261125000032-203af103",
    importedAt: "2026-11-25T00:00:13.239Z",
    products: Array.from({ length: count }, (_, index) => product(String(index + 1))),
    ...extra,
  };
}

const shipped = JSON.parse(readFileSync(new URL("../app/delivery/delivery-menu.json", import.meta.url), "utf8")) as {
  importedAt?: string;
  products?: unknown;
};

function snapshot(): DeliveryMenuSnapshot {
  return { products: pricedDeliveryProducts(shipped.products), importedAt: String(shipped.importedAt || "") };
}

test("a 49-product catalog is live, and a failed fetch keeps the last menu or the shipped snapshot", () => {
  const menu = snapshot();
  assert.equal(menu.products.length, 60);

  const live = resolveDeliveryCatalog({ status: 200, data: catalog(49), storeId: STORE, saved: null, snapshot: menu });
  assert.equal(live.source, "live");
  assert.equal(live.products.length, 49);
  assert.equal(live.products[0]?.publicProductId, "1");
  assert.equal(live.importedAt, "2026-11-25T00:00:13.239Z");
  assert.equal(live.saved?.products.length, 49);

  const failed = resolveDeliveryCatalog({ status: 500, data: { ok: false, storeId: STORE }, storeId: STORE, saved: live.saved, snapshot: menu });
  assert.equal(failed.source, "saved");
  assert.equal(failed.products.length, 49);
  assert.equal(failed.products[0]?.publicProductId, "1");
  assert.equal(failed.saved, live.saved);

  const cold = resolveDeliveryCatalog({ status: 0, data: null, storeId: STORE, saved: null, snapshot: menu });
  assert.equal(cold.source, "snapshot");
  assert.equal(cold.products.length, 60);
  assert.equal(cold.saved, null);

  const other = resolveDeliveryCatalog({
    status: 200,
    data: { ok: true, storeId: "ZZZ99", products: [product("other-store")] },
    storeId: STORE,
    saved: live.saved,
    snapshot: menu,
  });
  assert.equal(other.source, "saved");
  assert.equal(other.products.length, 49);
  assert.ok(other.products.every((item) => item.publicProductId !== "other-store"));

  const empty = resolveDeliveryCatalog({ status: 200, data: { ok: true, storeId: STORE, products: [] }, storeId: STORE, saved: null, snapshot: menu });
  assert.equal(empty.source, "snapshot");
  assert.equal(empty.products.length, 60);

  const loader = readFileSync(new URL("../app/delivery/DeliveryContent.tsx", import.meta.url), "utf8");
  const parser = readFileSync(new URL("../app/lib/deliveryCatalogParse.ts", import.meta.url), "utf8");
  assert.doesNotMatch(`${loader}\n${parser}`, /length >= 50|MIN_PRODUCTS = 50/);
  assert.match(loader, /liveDeliveryProducts/);
});
