import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  HIDDEN_SRL_BANNER_CONFIG,
  parseSixRedLeafBannerConfig,
  SRL_STORE_IDS,
} from "../app/components/useSixRedLeafBannerConfig.ts";

const hook = fs.readFileSync("app/components/useSixRedLeafBannerConfig.ts", "utf8");
const banner = fs.readFileSync("app/components/SixRedLeafTopBanner.tsx", "utf8");
const navbar = fs.readFileSync("app/components/Navbar.tsx", "utf8");

test("SRL banner starts hidden so the server HTML cannot flash it", () => {
  assert.equal(HIDDEN_SRL_BANNER_CONFIG.visible, false);
  assert.match(hook, /useState<SixRedLeafBannerConfig>\(HIDDEN_SRL_BANNER_CONFIG\)/);
  assert.match(banner, /if \(isTvBoardPath\(pathname\) \|\| !srl\.visible\) return null;/);
  assert.match(navbar, /<SixRedLeafTopBanner \/>/);
});

test("banner stays hidden unless the config explicitly enables this store", () => {
  assert.equal(parseSixRedLeafBannerConfig(null).visible, false);
  assert.equal(parseSixRedLeafBannerConfig([]).visible, false);
  assert.equal(parseSixRedLeafBannerConfig([{ enabled: false }]).visible, false);
  assert.equal(parseSixRedLeafBannerConfig([{ enabled: "true" }]).visible, false);
  assert.equal(parseSixRedLeafBannerConfig([{ href: "https://sixredleaf.com/delivery" }]).visible, false);
  assert.equal(
    parseSixRedLeafBannerConfig([{ enabled: true, disabled_stores: "MKC" }]).visible,
    false,
  );
  assert.equal(
    parseSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["MKC"] }], SRL_STORE_IDS).visible,
    false,
  );
  assert.equal(
    parseSixRedLeafBannerConfig([{ enabled: true, disabled_stores: ["main-kingston"] }]).visible,
    false,
  );
});

test("explicit enable keeps href and image overrides", () => {
  const parsed = parseSixRedLeafBannerConfig([
    {
      enabled: true,
      disabled_stores: [],
      href: " https://sixredleaf.com/custom ",
      desktop_image: " https://cdn.example/desktop.webp ",
      mobile_image: "https://cdn.example/mobile.webp",
    },
  ]);
  assert.deepEqual(parsed, {
    visible: true,
    href: "https://sixredleaf.com/custom",
    desktopImage: "https://cdn.example/desktop.webp",
    mobileImage: "https://cdn.example/mobile.webp",
  });
});

test("enabled row with blank overrides falls back to the coded href and local images", () => {
  const parsed = parseSixRedLeafBannerConfig([
    { enabled: true, disabled_stores: null, href: "  ", desktop_image: "", mobile_image: null },
  ]);
  assert.equal(parsed.visible, true);
  assert.equal(parsed.href, "https://sixredleaf.com/delivery");
  assert.equal(parsed.desktopImage, null);
  assert.equal(parsed.mobileImage, null);
});
