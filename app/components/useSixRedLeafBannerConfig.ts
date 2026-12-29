"use client";

import { useEffect, useState } from "react";

const CONFIG_URL =
  "https://xiunwctdcneminuiylip.supabase.co/rest/v1/fleet_banner_config?id=eq.srl_top_banner&select=enabled,disabled_stores,href,desktop_image,mobile_image";
const CONFIG_KEY = "sb_publishable_0tzH7Rydb7yTIwRD286v1A_ouLWvOve";

export const SRL_STORE_IDS: string[] = ["MKC", "MKC01", "main-kingston"];

const DEFAULT_HREF = "https://sixredleaf.com/delivery";

export type SixRedLeafBannerConfig = {
  visible: boolean;
  href: string;
  desktopImage: string | null;
  mobileImage: string | null;
};

export const HIDDEN_SRL_BANNER_CONFIG: SixRedLeafBannerConfig = {
  visible: false,
  href: DEFAULT_HREF,
  desktopImage: null,
  mobileImage: null,
};

function nonEmpty(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : null;
}

function storeIdSet(storeIds: string[]): Set<string> {
  return new Set(storeIds.map((s) => s.trim().toLowerCase()).filter(Boolean));
}

export function parseSixRedLeafBannerConfig(
  rows: unknown,
  storeIds: string[] = SRL_STORE_IDS,
): SixRedLeafBannerConfig {
  if (!Array.isArray(rows) || rows.length === 0) return HIDDEN_SRL_BANNER_CONFIG;
  const row = rows[0];
  if (!row || typeof row !== "object") return HIDDEN_SRL_BANNER_CONFIG;

  const record = row as {
    enabled?: unknown;
    disabled_stores?: unknown;
    href?: unknown;
    desktop_image?: unknown;
    mobile_image?: unknown;
  };

  if (typeof record.enabled !== "boolean") return HIDDEN_SRL_BANNER_CONFIG;
  if (record.disabled_stores != null && !Array.isArray(record.disabled_stores)) {
    return HIDDEN_SRL_BANNER_CONFIG;
  }

  const disabled = Array.isArray(record.disabled_stores)
    ? record.disabled_stores.map((s) => String(s).trim().toLowerCase())
    : [];
  const mine = storeIdSet(storeIds);
  const offForThisStore = disabled.some((s) => mine.has(s));

  return {
    visible: record.enabled === true && !offForThisStore,
    href: nonEmpty(record.href) ?? DEFAULT_HREF,
    desktopImage: nonEmpty(record.desktop_image),
    mobileImage: nonEmpty(record.mobile_image),
  };
}

export function useSixRedLeafBannerConfig(storeIds: string[] = SRL_STORE_IDS): SixRedLeafBannerConfig {
  const [config, setConfig] = useState<SixRedLeafBannerConfig>(HIDDEN_SRL_BANNER_CONFIG);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);

    fetch(CONFIG_URL, {
      cache: "no-store",
      headers: { apikey: CONFIG_KEY },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => {
        setConfig(parseSixRedLeafBannerConfig(rows, storeIds));
      })
      .catch(() => {
        setConfig(HIDDEN_SRL_BANNER_CONFIG);
      })
      .finally(() => clearTimeout(timer));

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [storeIds]);

  return config;
}
