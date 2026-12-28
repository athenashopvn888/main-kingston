import CigaretteSeasonalNotice from "../components/CigaretteSeasonalNotice";
import { redirect } from "next/navigation";
import { getCigaretteSnapshot, toPublicCigaretteState } from "../lib/cigaretteFeed";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { StoreMeshNav } from "../components/StoreMeshNav";
import { JsonLd } from "../lib/jsonLd";
import {
  CIGARETTES_LP_PATH,
  CIGARETTES_LP_FAQS,
  HOURS_LP_PATH,
  VAPE_LP_PATH,
  PATHS,
  lpFaqPageJsonLd,
  pageUrl,
} from "../lib/organicPaths";
import { STORE_NAP } from "../lib/storeNap";
import { getLiveMenu } from "../lib/liveMenu";
import { getItemPriceDisplay } from "../lib/itemPricing";
import SafeImage from "../components/SafeImage";
import styles from "../visit/visit.module.css";
import localStyles from "./page.module.css";

const PAGE_URL = pageUrl(CIGARETTES_LP_PATH);

export const metadata: Metadata = {
  title: { absolute: "Native Cigarettes on the Kingston Road Beach Corridor | Main Kingston Cannabis" },
  description:
    "Adults 19+ can walk the Upper Beaches cigarette counter at 615 Kingston Rd, south of Main Street Station. Posted carton and pack rows stay on the cigarette category. Tobacco is addictive.",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: "Native Cigarettes on the Kingston Road Beach Corridor | Main Kingston Cannabis",
    description:
      "Upper Beaches cigarette counter at 615 Kingston Rd. Read each pack or carton row on the category, then walk in. The door is Open 24 Hours.",
    url: PAGE_URL,
  },
};

export const dynamic = "force-dynamic";

function isCigaretteCategory(category: string | undefined) {
  const key = String(category || "").trim().toUpperCase();
  return key === "CIGARETTE" || key === "CIGARETTES";
}

function cigarettePriceLabel(price: string) {
  const display = getItemPriceDisplay(price).display;
  return display || "Ask staff for the current price";
}

function cigarettePriceValue(price: string) {
  return String(price || "").match(/[0-9]+(?:\.[0-9]{1,2})?/)?.[0];
}

export default async function NativeCigarettesKingstonRoadPage() {
  if (!toPublicCigaretteState(await getCigaretteSnapshot()).web) redirect("/items/vapes");
  const { items } = await getLiveMenu();
  const cigarettes = items.filter((item) => isCigaretteCategory(item.category));
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: STORE_NAP.homeUrl },
      { "@type": "ListItem", position: 2, name: "Native Cigarettes Kingston Road", item: PAGE_URL },
    ],
  };
  const itemListJsonLd = cigarettes.length
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Live cigarette packs and cartons at Main Kingston Cannabis",
        numberOfItems: cigarettes.length,
        itemListElement: cigarettes.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: item.name,
            sku: item.sku,
            image: item.image || undefined,
            url: `${STORE_NAP.homeUrl}/item/${item.slug}`,
            offers: cigarettePriceValue(item.price)
              ? {
                  "@type": "Offer",
                  priceCurrency: "CAD",
                  price: cigarettePriceValue(item.price),
                  availability: "https://schema.org/InStock",
                  url: `${STORE_NAP.homeUrl}/item/${item.slug}`,
                }
              : undefined,
          },
        })),
      }
    : null;
  return (
    <>
      <JsonLd data={lpFaqPageJsonLd(CIGARETTES_LP_FAQS, PAGE_URL)} />
      <JsonLd data={breadcrumbJsonLd} />
      {itemListJsonLd ? <JsonLd data={itemListJsonLd} /> : null}
      <main className={styles.main}>
        <Navbar />
        <CigaretteSeasonalNotice sticky />
        <article className={styles.content}>
          <p className={styles.kicker}>Kingston Road · Retail cigarettes · Adults 19+</p>
          <h1 className={styles.pageTitle}>Native cigarettes at Main Kingston Cannabis on Kingston Road</h1>
          <p className={styles.lede}>
            The cigarette counter at 615 Kingston Rd sits on the Upper Beaches
            face of Kingston Road, a few steps from the Main Street corner.
            Riders who get off Line 2 at Main Street Station and walk south past
            Gerrard are looking for this door, not a city-wide smoke directory.
            Adults 19+ only. Tobacco is addictive. Whatever carton or pack lines
            are posted today stay on the cigarette category.
          </p>

          <section>
            <h2 className={styles.sectionTitle}>Packs and cartons only at Kingston Rd and Main St</h2>
            <p>
              Main Kingston Cannabis sells cigarette packs and cartons only at
              this Upper Beaches counter. Adults 19+ need valid photo ID. Read
              each live row as a pack or a carton, then match that unit to the
              posted price. Tobacco is addictive.
            </p>
          </section>

          <section className={styles.nap} aria-labelledby="cigarettes-nap-title">
            <h2 id="cigarettes-nap-title" className={styles.sectionTitle}>Same NAP as the homepage hub</h2>
            <dl className={styles.napList}>
              <div>
                <dt>Store</dt>
                <dd>{STORE_NAP.name}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{STORE_NAP.addressLine}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${STORE_NAP.phoneIntl}`}>{STORE_NAP.phoneDisplay}</a>
                </dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>{STORE_NAP.hoursLabel}</dd>
              </div>
            </dl>
            <div className={styles.actions}>
              <Link className={styles.primary} href={PATHS.itemsCigarettes}>
                Open the cigarette category
              </Link>
              <Link className={styles.secondary} href="/visit">
                Kingston Road visit guide
              </Link>
              <Link className={styles.secondary} href="/">
                Homepage visit hub
              </Link>
            </div>
          </section>

          <section className={localStyles.productSection} aria-labelledby="cigarettes-live-grid-title">
            <h2 id="cigarettes-live-grid-title" className={styles.sectionTitle}>
              Live cigarette packs and cartons
            </h2>
            <p>
              Names, pictures, and prices below come from the store&apos;s live
              menu for 615 Kingston Rd. A listed pack or carton can change
              before you reach Kingston Rd and Main St. This page does not
              invent a brand, a price, or a stock count.
            </p>
            {cigarettes.length > 0 ? (
              <div className={localStyles.productGrid}>
                {cigarettes.map((item) => (
                  <Link
                    className={localStyles.productCard}
                    href={`/item/${item.slug}`}
                    key={item.sku}
                  >
                    <div className={localStyles.productMedia}>
                      {item.image ? (
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className={localStyles.productImage}
                        />
                      ) : (
                        <span className={localStyles.productPlaceholder}>{item.name[0]}</span>
                      )}
                    </div>
                    <div className={localStyles.productBody}>
                      <strong className={localStyles.productName}>{item.name}</strong>
                      <span className={localStyles.productPrice}>{cigarettePriceLabel(item.price)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className={localStyles.fallback}>
                The live cigarette feed is empty or gated right now. Open{" "}
                <Link href={PATHS.itemsCigarettes}>/items/cigarettes</Link> for
                the current category, or call{" "}
                <a href={`tel:${STORE_NAP.phoneIntl}`}>{STORE_NAP.phoneDisplay}</a>.
              </p>
            )}
          </section>

          <section>
            <h2 className={styles.sectionTitle}>Reading a row on this Upper Beaches shelf</h2>
            <p>
              Open the cigarette category and stay on one row: the name, whether
              that row is a single pack or a carton, and the figure printed beside
              it. Mixing a single-pack figure with a carton figure will not tell
              you what the Kingston Road shelf costs. If a name you want is
              missing, call{" "}
              <a href={`tel:${STORE_NAP.phoneIntl}`}>{STORE_NAP.phoneDisplay}</a>{" "}
              before you leave the Danforth, or open{" "}
              <Link href={PATHS.itemsCigarettes}>/items/cigarettes</Link>. A
              picture preview also sits on the{" "}
              <Link href="/info/native-cigarettes-kingston-road">
                Kingston Road cigarette information page
              </Link>
              . This page does not invent a price.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>From the station to the Kingston Road counter</h2>
            <p>
              Curb parking is the stretch of Kingston Road in front of 615. Signs
              change by block, so read the Upper Beaches curb before you lock the
              car. The 64 Main bus runs along Main Street. When the 503 Kingston
              Rd streetcar is in service it follows the corridor itself. Woodbine
              Beach and Kew Gardens sit south, toward Queen — they are landmarks,
              not the pin for this door. Adults 19+ show government photo ID at
              every hour, including overnight. The shop already publishes Open 24
              Hours.
            </p>
            <p>
              Arrival notes live on the <Link href="/visit">visit guide</Link>.
              Open-now questions live on the{" "}
              <Link href={HOURS_LP_PATH}>24-hour Kingston Road dispensary</Link>{" "}
              page. Nicotine devices are a different list — use{" "}
              <Link href={VAPE_LP_PATH}>nicotine vape on the Kingston Road Beach corridor</Link>.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>Walk-in and delivery details for this Upper Beaches door</h2>
            <ul className={localStyles.visitFacts}>
              <li>
                Address: {STORE_NAP.streetAddress}, Toronto, ON {STORE_NAP.postalCode}
              </li>
              <li>Hours: open 24 hours daily ({STORE_NAP.hoursLabel})</li>
              <li>
                Phone:{" "}
                <a href={`tel:${STORE_NAP.phoneIntl}`}>{STORE_NAP.phoneDisplay}</a>
              </li>
              <li>
                Pocket: {STORE_NAP.intersection}, {STORE_NAP.neighborhood} (East Toronto)
              </li>
            </ul>
            <p>
              Walk-in retail at 615 Kingston Rd stays open 24 hours daily for
              adults 19+ with valid photo ID. Cigarette packs and cartons are
              sold at that Kingston Road counter. Weed delivery from this shop
              is a separate dispatcher path on the{" "}
              <Link href={PATHS.deliveryCatalog}>delivery menu</Link>: the live
              menu states a $60 product minimum, and the dispatcher confirms
              destination eligibility. For packs and cartons in hand, walk in
              or call{" "}
              <a href={`tel:${STORE_NAP.phoneIntl}`}>{STORE_NAP.phoneDisplay}</a>.
            </p>
          </section>

          <StoreMeshNav currentPath={CIGARETTES_LP_PATH} />

          <section>
            <h2 className={styles.sectionTitle}>Kingston Road cigarette questions</h2>
            {CIGARETTES_LP_FAQS.map((faq) => (
              <details key={faq.q} className={styles.faqItem}>
                <summary className={styles.faqQuestion}>{faq.q}</summary>
                <p className={styles.faqAnswer}>{faq.a}</p>
              </details>
            ))}
          </section>
        </article>
        <Footer />
      </main>
    </>
  );
}
