import type { Metadata } from "next";
import Link from "next/link";
import { ISSUES } from "../../lib/corrections";
import { listCorrections, type ReadError } from "../../lib/correction-store";
import { formatChecked } from "../../lib/site";

/**
 * Reads the store on each request: the log changes when a correction is
 * resolved, which is not a moment a build can predict.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Corrections — Èkó Season",
  description:
    "The corrections readers sent that we confirmed, and the date each row was re-checked because of one.",
  alternates: { canonical: "/corrections" },
};

const issueLabel = (issue: string) =>
  ISSUES.find((item) => item.id === issue)?.label ?? "Correction";

/** Only a path on this site is rendered as a link. */
const safePath = (page: string) =>
  page.startsWith("/") && !page.startsWith("//") ? page : null;

const unavailableState = (error: ReadError) => (
  <div className="rounded-2xl border border-ember/40 bg-ember/5 p-6">
    <p className="font-display text-xl leading-tight text-alert">
      This log could not be read.
    </p>
    <p className="mt-2 text-sm leading-relaxed text-ink/75">
      The corrections store behind this page could not be read when this page
      was built, so the list below is empty for now. That is not the same as
      nothing having been resolved — the records may exist but be unavailable,
      and this page will catch up when the store is reachable again.
    </p>
    <p className="mt-2 text-[11px] leading-relaxed text-muted">
      {error.error.message}
    </p>
  </div>
);

export default async function CorrectionsPage() {
  const result = await listCorrections();

  if (!result.ok) {
    return (
      <main className="bg-cream text-ink">
        <div className="mx-auto max-w-3xl px-6 py-16 sm:px-10 sm:py-24">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
            <Link href="/" className="hover:text-ink">
              Èkó Season
            </Link>{" "}
            / Corrections log
          </p>

          <h1 className="mt-4 font-display text-4xl leading-[1.05] sm:text-5xl">
            Corrections we have made
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/75">
            A card that says &ldquo;verified&rdquo; is a claim about a day. This is
            the log behind that claim: what a reader reported, and what changed as
            a result. An entry appears when the claim has been checked, not when it
            is sent — so silence here means unconfirmed, not ignored.
          </p>

          <p className="mt-3 max-w-xl text-[11px] leading-relaxed text-muted">
            The reader&rsquo;s own words and any contact details are never
            published. What is listed is the row, what was wrong, and what we did
            about it.
          </p>

          {unavailableState(result.error)}

          <div className="mt-12 border-t border-ink/10 pt-6">
            <p className="text-sm leading-relaxed text-ink/75">
              Found something wrong on a card?{" "}
              <Link
                href="/report"
                className="underline decoration-ember underline-offset-2 hover:decoration-ink"
              >
                Send a correction
              </Link>{" "}
              — no account, and no email needed.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const resolved = result.items
    .filter((item) => item.status === "resolved")
    .sort((a, b) => (b.resolvedAt ?? "").localeCompare(a.resolvedAt ?? ""));

  return (
    <main className="bg-cream text-ink">
      <div className="mx-auto max-w-3xl px-6 py-16 sm:px-10 sm:py-24">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/" className="hover:text-ink">
            Èkó Season
          </Link>{" "}
          / Corrections log
        </p>

        <h1 className="mt-4 font-display text-4xl leading-[1.05] sm:text-5xl">
          Corrections we have made
        </h1>

        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/75">
          A card that says &ldquo;verified&rdquo; is a claim about a day. This is
          the log behind that claim: what a reader reported, and what changed as
          a result. An entry appears when the claim has been checked, not when it
          is sent — so silence here means unconfirmed, not ignored.
        </p>

        <p className="mt-3 max-w-xl text-[11px] leading-relaxed text-muted">
          The reader&rsquo;s own words and any contact details are never
          published. What is listed is the row, what was wrong, and what we did
          about it.
        </p>

        <div className="mt-10">
          {resolved.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-white/60 p-6">
              <p className="font-display text-xl leading-tight">
                Nothing resolved yet.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">
                No correction has been checked and closed since this log started.
                When one is, it appears here with the date the row was re-checked.
              </p>
            </div>
          ) : (
            <>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
                {resolved.length} {resolved.length === 1 ? "correction" : "corrections"}
              </p>
              <ul className="mt-3">
                {resolved.map((item) => {
                  const path = item.page ? safePath(item.page) : null;
                  return (
                    <li key={item.id} className="border-t border-ink/10 py-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="font-display text-xl leading-tight">
                          {item.label || item.page || "A row"}
                        </p>
                        <time
                          dateTime={item.resolvedAt ?? undefined}
                          className="text-[11px] uppercase tracking-[0.18em] text-muted"
                        >
                          {formatChecked(item.resolvedAt?.slice(0, 10))}
                        </time>
                      </div>

                      <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-gilt-500">
                        {issueLabel(item.issue)}
                      </p>

                      {path && (
                        <Link
                          href={path}
                          className="mt-1 inline-block font-mono text-[11px] text-muted underline decoration-dash decoration-ink/25 underline-offset-2 hover:text-ink"
                        >
                          {path}
                        </Link>
                      )}

                      {item.resolution && (
                        <p className="mt-3 text-sm leading-relaxed text-ink/80">
                          {item.resolution}
                        </p>
                      )}

                      <p className="mt-2 text-[11px] text-muted">
                        {item.verifiedAt
                          ? `Row verified ${formatChecked(item.verifiedAt)} — the date on the card moved to cover the fix.`
                          : "This row is rebuilt from its feed, so it carries no separate verified date."}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        <div className="mt-12 border-t border-ink/10 pt-6">
          <p className="text-sm leading-relaxed text-ink/75">
            Found something wrong on a card?{" "}
            <Link
              href="/report"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              Send a correction
            </Link>{" "}
            — no account, and no email needed.
          </p>
        </div>
      </div>
    </main>
  );
}
