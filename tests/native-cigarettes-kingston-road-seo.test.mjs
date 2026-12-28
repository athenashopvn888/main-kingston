import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("native cigarettes Kingston Road LP keeps URL identity and adds the live SCC01 package", () => {
  const page = read("app/native-cigarettes-kingston-road/page.tsx");
  const organic = read("app/lib/organicPaths.ts");
  const sitemap = read("app/sitemap.ts");
  const home = read("app/HomePage.tsx");
  const footer = read("app/components/Footer.tsx");

  assert.match(page, /title: \{ absolute: "Native Cigarettes on the Kingston Road Beach Corridor \| Main Kingston Cannabis" \}/);
  assert.match(page, /Native cigarettes at Main Kingston Cannabis on Kingston Road/);
  assert.match(page, /canonical: PAGE_URL/);
  assert.match(page, /getLiveMenu/);
  assert.match(page, /CIGARETTE/);
  assert.match(page, /\/item\/\$\{item\.slug\}/);
  assert.match(page, /PATHS\.itemsCigarettes/);
  assert.match(page, /Packs and cartons only/);
  assert.match(page, /packs and cartons only/i);
  assert.match(page, /STORE_NAP\.addressLine/);
  assert.match(page, /open 24 hours daily/);
  assert.match(page, /tel:\$\{STORE_NAP\.phoneIntl\}/);
  assert.match(page, /BreadcrumbList/);
  assert.match(page, /Native Cigarettes Kingston Road/);
  assert.match(page, /lpFaqPageJsonLd\(CIGARETTES_LP_FAQS, PAGE_URL\)/);
  assert.match(page, /<details /);
  assert.doesNotMatch(page, /loose cigarette|single cigarette/i);

  const cigFaqs = organic.split("export const CIGARETTES_LP_FAQS")[1].split("export const DISPENSARY_LP_FAQS")[0];
  assert.ok((cigFaqs.match(/q: "/g) || []).length >= 5);
  assert.match(cigFaqs, /packs and cartons only/);
  assert.match(cigFaqs, /open 24 hours daily/);
  assert.match(cigFaqs, /live cigarette menu/);
  assert.match(cigFaqs, /valid government photo ID/);
  assert.match(cigFaqs, /walk-in counter/);

  assert.match(sitemap, /native-cigarettes-kingston-road/);
  assert.match(sitemap, /priority: 0\.9/);
  assert.match(home, /CIGARETTES_LP_PATH/);
  assert.match(footer, /\/native-cigarettes-kingston-road/);
});
