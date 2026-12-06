import { hitArea } from "../../lib/touch-target";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../../components/json-ld";
import { SiteFooter } from "../../components/site-footer";
import { markets, type Market } from "../../data/activities";
import { breadcrumbLd } from "../../lib/seo";
import { SOCIAL_IMAGE } from "../../lib/site";

export const metadata: Metadata = {
  title: "Where to buy things in Lagos — phones, car parts, fabric — Èkó Season",
  description:
    "Which Lagos market to go to for phones and electronics, car parts, clothes and fabric, food and wholesale — Computer Village, Ladipo, Alaba, Trade Fair, Idumota, Yaba, Katangua, Mile 12, Ile-Epo, Oyingbo, Sabo, Oko-Oba, Oluwo, Makoko and Mushin.",
  alternates: { canonical: "/markets" },
  openGraph: {
    type: "article",
    siteName: "Èkó Season",
    url: "/markets",
    title: "Where to buy things in Lagos",
    description:
      "The market for phones, the market for car parts, the market for fabric — and how each of them actually works.",
    images: [
      { url: SOCIAL_IMAGE, width: 1200, height: 630, alt: "Markets in Lagos" },
    ],
  },
};

/**
 * The buying index. Market cards live in data/activities.ts; this page only
 * decides which need each one answers. Anything not listed here still appears
 * under "Also worth knowing", so a new market can never vanish from the index.
 * An id in a group that no market has fails the build: a renamed or mistyped id
 * would otherwise drop that market out of the only index that lists it.
 */
const GROUPS: { title: string; blurb: string; ids: string[] }[] = [
  {
    title: "Phones, laptops and electronics",
    blurb:
      "Ikeja for anything with a screen and a repair bench, Ojo for appliances, sound and the generators that keep them on.",
    ids: ["computer-village", "alaba"],
  },
  {
    title: "Car parts",
    blurb:
      "Ladipo is the reference for the whole country; Trade Fair keeps a large spare-parts section of its own on the Badagry corridor.",
    ids: ["ladipo", "trade-fair"],
  },
  {
    title: "Clothes, fabric and shoes",
    blurb:
      "Idumota and Balogun for new stock, fabric by the yard and tailors; Yaba for cheap new clothes; Katangua for okrika by the bale.",
    ids: ["idumota", "yaba", "katangua"],
  },
    {
    title: "Food, fish and bulk groceries",
    blurb: "Mile 12 is the wholesale food market for the city, Ile-Epo is the staple market at Abule Egba — yam, rice and garri — Oyingbo is where the fish is, and the food markets stretch from Sabo in Ikorodu to Oluwo in Epe and the lagoon-side stalls of Makoko.",
    ids: ["mile-12", "ilepo", "oyingbo", "sabo", "oko-oba", "ijora-fish", "oluwo", "makoko", "mushin"],
  },
  {
    title: "Wholesale: cosmetics, hair, jewellery, textiles",
    blurb:
      "Trade Fair is a complex rather than a market — it holds several, and the wholesale side sells in cartons, not singles.",
    ids: ["trade-fair"],
  },
];

const RULES = [
  "Prices are opening offers. Haggling is expected, and paying the first number is the same as tipping.",
  "Cash works everywhere; cards mostly do not. Small notes are worth more than a large one, in every sense.",
  "Test anything electrical in the shop, with your own plug, before it leaves the counter.",
  "Ask new, used or refurbished, and get the answer before you discuss price. The words are used loosely.",
  "Assume no returns. A receipt with the shop's stamp is the most you can usually get, and only sometimes.",
  "Go in the morning, on a weekday. By afternoon the lanes are solid, the prices firm up and the parking is gone.",
];

const CARD =
  "group flex flex-col rounded-2xl border border-ink/10 bg-white/60 p-4 transition hover:border-ink/30";

export default function MarketsPage() {
  const byId = new Map<string, Market>(markets.map((market) => [market.id, market]));

  const unknown = GROUPS.flatMap((group) =>
    group.ids
      .filter((id) => !byId.has(id))
      .map((id) => `"${id}" in group "${group.title}"`),
  );
  if (unknown.length > 0) {
    throw new Error(
      `/markets lists market ids that do not exist: ${unknown.join(", ")}. ` +
        `Known ids: ${markets.map((market) => market.id).join(", ")}.`,
    );
  }

  const used = new Set(GROUPS.flatMap((group) => group.ids));
  const leftovers = markets.filter((market) => !used.has(market.id));

  const groups = [
    ...GROUPS,
    ...(leftovers.length
      ? [
          {
            title: "Also worth knowing",
            blurb: "Markets in the guide that do not fit a single need.",
            ids: leftovers.map((market) => market.id),
          },
        ]
      : []),
  ];

  return (
    <main className="bg-cream text-ink">
      <JsonLd
        data={breadcrumbLd([
          { name: "Èkó Season", path: "/" },
          { name: "Where to buy things", path: "/markets" },
        ])}
      />

      <div className="mx-auto max-w-3xl px-6 pt-8 pb-20 sm:px-10">
        <nav className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/" className={`relative transition hover:text-ink ${hitArea}`}>
            ← Èkó Season
          </Link>
          <Link href="/activities#markets" className={`relative transition hover:text-ink ${hitArea}`}>
            Markets as outings
          </Link>
        </nav>

        <p className="mt-10 text-[11px] uppercase tracking-[0.2em] text-muted">
          Shopping
        </p>

        <header className="mt-4 border-b border-ink/10 pb-8">
          <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
            Where to buy things
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/75">
            Lagos does not have a shopping district; it has a market for each
            thing, usually on the far side of the city from the other. This is
            the short version: what you need, where it is sold, and what to
            expect when you walk in.
          </p>
        </header>

        <div className="mt-10 space-y-10">
          {groups.map((group) => (
            <section key={group.title}>
              <h2 className="font-display text-2xl leading-tight">{group.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">{group.blurb}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {group.ids.map((id) => {
                  // Checked above: every id in a group resolves to a market.
                  const market = byId.get(id) as Market;
                  return (
                    <Link key={`${group.title}-${id}`} href={`/markets/${market.id}`} className={CARD}>
                      <p className="font-display text-lg leading-tight">
                        {market.name}
                      </p>
                      <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-gilt-500">
                        {market.area}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-ink/75">
                        {market.knownFor}
                      </p>
                      <p className="mt-3 text-[11px] text-muted group-hover:text-ink">
                        What to buy there →
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-14">
          <h2 className="font-display text-2xl">How a Lagos market works</h2>
          <ul className="mt-4 space-y-3">
            {RULES.map((rule) => (
              <li
                key={rule}
                className="flex gap-3 text-sm leading-relaxed text-ink/80"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ember" aria-hidden />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 rounded-2xl border border-ink/10 bg-white/50 p-5">
          <p className="text-sm leading-relaxed text-ink/80">
            Going for the trip rather than the errand?{" "}
            <Link
              href="/activities#markets"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              The market cards
            </Link>{" "}
            cover each place as somewhere to spend a morning — photos, what it
            smells like, and when to go. Every market here also has its own page
            with what is sold, before-you-go advice and directions.
          </p>
        </section>

        <div className="mt-12 border-t border-ink/10 pt-6">
          <p className="text-[11px] leading-relaxed text-muted">
            Names, areas and stock are read from the same cards the rest of the
            guide uses. If a market has moved, closed or changed what it sells,
            the{" "}
            <Link
              href="/report"
              className="underline decoration-ink/30 underline-offset-2 hover:text-ink"
            >
              correction form
            </Link>{" "}
            is the fastest way to fix it.
          </p>
        </div>
      </div>

      <div className="mt-auto pt-16">
        <SiteFooter />
      </div>
    </main>
  );
}
