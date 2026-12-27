/* -- Product & Item Types -- */
export interface FlowerProduct {
  sku: string;
  name: string;
  slug: string;
  tier: string;
  type: "indica" | "sativa" | "hybrid";
  isHot: boolean;
  isSale: boolean;
  thc: string;
  price3g: PricePoint | null;
  price5g: PricePoint | null;
  price14g: PricePoint | null;
  price28g: PricePoint | null;
  image: string;
}

export interface PricePoint {
  regular: number;
  sale: number | null;
}

export interface ItemProduct {
  sku: string;
  name: string;
  slug: string;
  category: string;
  type: string;
  thc: string;
  mg: string;
  price: string;
  image: string;
  promoImage: string | null;
}

/* Data imports (static fallback) */
import flowersJson from "./flowers.json";
import itemsJson from "./items.json";
import type { BoardDeal } from "./flowerDeals";
import { getTvData } from "./fullPos";

export const allFlowers: FlowerProduct[] = flowersJson as FlowerProduct[];
export const allItems: ItemProduct[] = itemsJson as ItemProduct[];

/* Live stock fetch from Apps Script */
// Shared fleet menu feed (no Gmail on requests). Read ONLY from MENU_FEED_URL; the legacy
// APPS_SCRIPT_URL env is ignored on purpose (it pointed at old Gmail-per-request scripts).
const APPS_SCRIPT_URL =
  (process.env.MENU_FEED_URL || "").trim() ||
  "https://script.google.com/macros/s/AKfycbx09_sDal1eMVF1r-hUck4e7oq_XBHEWhGvA79JuhZNQ6P4CdhCas0xE3FfexWQ3hq4/exec";

/**
 * Fetch live stock-filtered products from Apps Script endpoint.
 * Used at build time (getStaticProps / generateStaticParams).
 * Falls back to static JSON if endpoint not configured.
 */
export async function fetchLiveProducts(): Promise<{
  flowers: FlowerProduct[];
  items: ItemProduct[];
  isLive: boolean;
  stockDate: string | null;
}> {
  try {
    const [flowerResult, itemResult] = await Promise.all([
      getTvData({ type: "flowers", appsScriptUrl: APPS_SCRIPT_URL, staticFlowers: allFlowers, staticItems: allItems }),
      getTvData({ type: "items", appsScriptUrl: APPS_SCRIPT_URL, staticFlowers: allFlowers, staticItems: allItems }),
    ]);
    return {
      flowers: flowerResult.body as unknown as FlowerProduct[],
      items: itemResult.body as unknown as ItemProduct[],
      isLive: flowerResult.headers["x-tv-data-source"] === "full-pos",
      stockDate: flowerResult.headers["x-tv-data-as-of"] || null,
    };
  } catch (err) {
    console.warn("[products] Live fetch failed, using static data:", err);
    return {
      flowers: allFlowers,
      items: allItems,
      isLive: false,
      stockDate: null,
    };
  }
}

export const TIER_CONFIG: Record<
  string,
  {
    name: string;
    slug: string;
    color: string;
    icon: string;
    tagline: string;
    banner: string;
    unitPrice: number /* $/g */;
    deal3g: BoardDeal | null;
    deal6g: BoardDeal | null;
  }
> = {
  EXOTIC: {
    name: "Exotic Weed",
    slug: "exotic-weed",
    color: "#f59e0b",
    icon: "\uD83D\uDD25",
    tagline: "Explore the current Exotic flower menu",
    banner: "/banners/exotics_banner.webp",
    unitPrice: 20,
    deal3g: { label: "Buy 2g Get 1g FREE", total: "3G", price: 40, grams: 3, equals: "2g=3g" },
    deal6g: { label: "Buy 3g Get 3g FREE", total: "6G", price: 60, grams: 6, equals: "3g=6g" },
  },
  PREMIUM: {
    name: "Premium Weed",
    slug: "premium-weed",
    color: "#a78bfa",
    icon: "\uD83D\uDC8E",
    tagline: "Explore the current Premium flower menu",
    banner: "/banners/premium_banner.webp",
    unitPrice: 15,
    deal3g: { label: "Buy 2g Get 1g FREE", total: "3G", price: 30, grams: 3, equals: "2g=3g" },
    deal6g: { label: "Buy 3g Get 3g FREE", total: "6G", price: 45, grams: 6, equals: "3g=6g" },
  },
  "AAA+": {
    name: "AAA+ Weed",
    slug: "aaa-weed",
    color: "#22d3ee",
    icon: "\u26A1",
    tagline: "Explore the current AAA+ flower menu",
    banner: "/banners/aaa_plus_banner.webp",
    unitPrice: 10,
    deal3g: { label: "Buy 2g Get 1g FREE", total: "3G", price: 20, grams: 3, equals: "2g=3g" },
    deal6g: { label: "Buy 3g Get 3g FREE", total: "6G", price: 30, grams: 6, equals: "3g=6g" },
  },
  AA: {
    name: "AA Weed",
    slug: "aa-weed",
    color: "#34d399",
    icon: "\u2726",
    tagline: "Explore the current AA flower menu",
    banner: "/banners/aa_banner.webp",
    unitPrice: 4,
    deal3g: null,
    deal6g: null,
  },
  BUDGET: {
    name: "Budget Weed",
    slug: "budget-weed",
    color: "#94a3b8",
    icon: "\uD83D\uDCB0",
    tagline: "Shreds & value OZs \u00B7 From $40/oz",
    banner: "/banners/budget_banner.webp",
    unitPrice: 3,
    deal3g: { label: "$10 / 3g Special", total: "3G", price: 10, grams: 3 },
    deal6g: null,
  },
};

/* Item category config */
export interface CategoryInfo {
  name: string;
  slug: string;
  color: string;
  icon: string;
  banner?: string;
  seoTitle: string;
  seoIntro: string;
  seoDescription: string;
  faqs: { q: string; a: string }[];
}

export const CATEGORY_CONFIG: Record<string, CategoryInfo> = {
  EDIBLES: {
    banner: "/banners/edibles_prerolls_more_banner.webp",
    name: "Edibles",
    slug: "edibles",
    color: "#f97316",
    icon: "",
    seoTitle: "Edibles Toronto | Main Kingston Cannabis",
    seoIntro:
      "Browse edibles category information at Main Kingston Cannabis near Kingston Road and Main Street.",
    seoDescription:
      "Review edibles category information for Main Kingston Cannabis in Toronto. Confirm current menu details before visiting 615 Kingston Rd. This page supports browsing and does not promise current product listings.",
    faqs: [
      {
        q: "What edibles information can shoppers review?",
        a: "Customers can review edibles category information and confirm current menu details before visiting Main Kingston Cannabis.",
      },
      {
        q: "Does this page guarantee current listings?",
        a: "No. Category details can change, so customers should confirm the current menu before visiting.",
      },
    ],
  },

  "VAPE PENS": {
    banner: "/banners/01_Vape_Pens.webp",
    name: "Nic Vape",
    slug: "vapes",
    color: "#8b5cf6",
    icon: "NV",
    seoTitle: "Nicotine Vape Menu Kingston Road",
    seoIntro: "Browse nicotine vape devices, formats, flavours, puff counts and listed prices at Main Kingston Cannabis.",
    seoDescription: "Compare nicotine vape devices, formats, flavours, puff counts and listed prices at Main Kingston Cannabis, 615 Kingston Rd.",
    faqs: [
      { q: "What nicotine vape details are available?", a: "Compare listed device formats, flavours, puff counts and prices before visiting Main Kingston Cannabis." },
      { q: "Can I compare nicotine vape prices online?", a: "Yes. Current listings show available product details and posted prices for Kingston Road shoppers." },
    ],
  },
  "VAPE DISPOSABLE": {
    banner: "/banners/02_Vape_Disposable.webp",
    name: "THC Vape",
    slug: "vape-disposables",
    color: "#a78bfa",
    icon: "V",
    seoTitle: "THC Vape Menu Kingston Road",
    seoIntro: "Browse THC vape products and listed prices at Main Kingston Cannabis.",
    seoDescription: "Compare listed THC vape products, formats and prices at Main Kingston Cannabis, 615 Kingston Rd near Main Street.",
    faqs: [
      { q: "What THC vape details are available?", a: "Compare listed product names, formats and prices before visiting Main Kingston Cannabis." },
      { q: "Can I compare THC vape prices online?", a: "Yes. Current listings show available product details and posted prices for Kingston Road shoppers." },
    ],
  },
  CONCENTRATES: {
    banner: "/banners/03_Concentrates.webp",
    name: "Concentrates",
    slug: "concentrates",
    color: "#f59e0b",
    icon: "",
    seoTitle: "Concentrates Toronto | Main Kingston Cannabis",
    seoIntro:
      "Browse concentrates category information at Main Kingston Cannabis near Kingston Road and Main Street.",
    seoDescription:
      "Review concentrates category information for Main Kingston Cannabis in Toronto. Confirm current menu details before visiting 615 Kingston Rd. This page supports browsing and does not promise current product listings.",
    faqs: [
      {
        q: "What concentrates information can shoppers review?",
        a: "Customers can review concentrates category information and confirm current menu details before visiting Main Kingston Cannabis.",
      },
      {
        q: "Does this page guarantee current listings?",
        a: "No. Category details can change, so customers should confirm the current menu before visiting.",
      },
    ],
  },

  PREROLLS: {
    banner: "/banners/04_Pre_Rolls.webp",
    name: "Pre-Rolls",
    slug: "prerolls",
    color: "#22c55e",
    icon: "",
    seoTitle: "Pre-Rolls Toronto | Main Kingston Cannabis",
    seoIntro:
      "Browse pre-rolls category information at Main Kingston Cannabis near Kingston Road and Main Street.",
    seoDescription:
      "Review pre-rolls category information for Main Kingston Cannabis in Toronto. Confirm current menu details before visiting 615 Kingston Rd. This page supports browsing and does not promise current product listings.",
    faqs: [
      {
        q: "What pre-rolls information can shoppers review?",
        a: "Customers can review pre-rolls category information and confirm current menu details before visiting Main Kingston Cannabis.",
      },
      {
        q: "Does this page guarantee current listings?",
        a: "No. Category details can change, so customers should confirm the current menu before visiting.",
      },
    ],
  },

  "ADD ONS": {
    banner: "/banners/05_Accessories.webp",
    name: "Accessories",
    slug: "add-ons",
    color: "#34d399",
    icon: "",
    seoTitle: "Accessories Toronto | Main Kingston Cannabis",
    seoIntro:
      "Browse accessories category information at Main Kingston Cannabis near Kingston Road and Main Street.",
    seoDescription:
      "Review accessories category information for Main Kingston Cannabis in Toronto. Confirm current menu details before visiting 615 Kingston Rd. This page supports browsing and does not promise current product listings.",
    faqs: [
      {
        q: "What accessories information can shoppers review?",
        a: "Customers can review accessories category information and confirm current menu details before visiting Main Kingston Cannabis.",
      },
      {
        q: "Does this page guarantee current listings?",
        a: "No. Category details can change, so customers should confirm the current menu before visiting.",
      },
    ],
  },

  "MAGIC & OTHERS": {
    name: "Magic Stuff",
    slug: "magic",
    color: "#64748b",
    icon: "",
    seoTitle: "Magic Stuff Toronto | Main Kingston Cannabis",
    seoIntro:
      "Browse magic stuff category information at Main Kingston Cannabis near Kingston Road and Main Street.",
    seoDescription:
      "Review magic stuff category information for Main Kingston Cannabis in Toronto. Confirm current menu details before visiting 615 Kingston Rd. This page supports browsing and does not promise current product listings.",
    faqs: [
      {
        q: "What magic stuff information can shoppers review?",
        a: "Customers can review magic stuff category information and confirm current menu details before visiting Main Kingston Cannabis.",
      },
      {
        q: "Does this page guarantee current listings?",
        a: "No. Category details can change, so customers should confirm the current menu before visiting.",
      },
    ],
  },

  CIGARETTES: {
    banner: "/banners/native-cigarette-offer-20260822.webp",
    name: "Cigarettes",
    slug: "cigarettes",
    color: "#78716c",
    icon: "CG",
    seoTitle: "Native Cigarette Menu Kingston Road",
    seoIntro: "Browse Native cigarette brands, pack styles and listed prices at Main Kingston Cannabis.",
    seoDescription: "The cigarette menu at Main Kingston Cannabis lists cigarette brands, styles and prices for Kingston Road shoppers. Visit 615 Kingston Rd. Open 24 Hours.",
    faqs: [
      { q: "Does Main Kingston Cannabis list Native cigarettes?", a: "Yes. Compare listed Native cigarette brands, styles and prices from Main Kingston Cannabis." },
      { q: "What cigarette styles are listed?", a: "The selection includes full, light and menthol styles across several listed brands." },
      { q: "Where is Main Kingston Cannabis?", a: "Main Kingston Cannabis is at 615 Kingston Rd." },
    ],
  },
};

/* Helper functions */
export function getFlowersByTier(tier: string): FlowerProduct[] {
  return allFlowers.filter((f) => f.tier.toUpperCase() === tier.toUpperCase());
}

export function getFlowerBySlug(slug: string): FlowerProduct | undefined {
  return allFlowers.find((f) => f.slug === slug);
}

export function getItemsByCategory(category: string): ItemProduct[] {
  return allItems.filter(
    (i) => i.category.toUpperCase() === category.toUpperCase(),
  );
}

export function getTierFromSlug(
  slug: string,
): { key: string; config: (typeof TIER_CONFIG)[string] } | undefined {
  const entry = Object.entries(TIER_CONFIG).find(([, v]) => v.slug === slug);
  if (!entry) return undefined;
  return { key: entry[0], config: entry[1] };
}

export function getCategoryFromSlug(
  slug: string,
): { key: string; config: (typeof CATEGORY_CONFIG)[string] } | undefined {
  const entry = Object.entries(CATEGORY_CONFIG).find(
    ([, v]) => v.slug === slug,
  );
  if (!entry) return undefined;
  return { key: entry[0], config: entry[1] };
}

export function getLowestPrice(flower: FlowerProduct): number | null {
  const prices = [
    flower.price3g,
    flower.price5g,
    flower.price14g,
    flower.price28g,
  ]
    .filter((p): p is PricePoint => p !== null)
    .map((p) => p.sale ?? p.regular);
  return prices.length ? Math.min(...prices) : null;
}

export function formatPrice(p: PricePoint | null): string {
  if (!p) return "—";
  if (p.sale !== null) return `$${p.sale}`;
  return `$${p.regular}`;
}
