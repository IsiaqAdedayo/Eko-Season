import type { Metadata } from "next";
import Link from "next/link";
import { ReportForm } from "../../components/report-form";
import type { CorrectionKind } from "../../lib/corrections";
import { REPORT_EMAIL } from "../../lib/site";

export const metadata: Metadata = {
  title: "Report a correction — Èkó Season",
  description:
    "Tell us which row is wrong and what you saw. No account, and no email needed.",
  // A form is not a search result: keep it out of the index, follow its links.
  robots: { index: false, follow: true },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? (value[0] ?? "") : (value ?? "");

export default async function ReportPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = one(params.page).slice(0, 200);
  const row = one(params.row).slice(0, 120);
  const label = one(params.label).slice(0, 120);
  const rawKind = one(params.kind);
  const kind: CorrectionKind = ["place", "show", "movie", "page"].includes(
    rawKind,
  )
    ? (rawKind as CorrectionKind)
    : "page";

  return (
    <main className="bg-cream text-ink">
      <div className="mx-auto max-w-2xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          <Link href="/" className="hover:text-ink">
            Èkó Season
          </Link>{" "}
          / Corrections
        </p>

        <h1 className="mt-4 font-display text-4xl leading-[1.05] sm:text-5xl">
          {label || page ? (
            <>Something wrong on a card?</>
          ) : (
            <>Report a correction</>
          )}
        </h1>

        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/75">
          {label || page ? (
            <>
              Every row on this site carries a source and a date we last read it.
              That is a copy of what a source said, not a promise that a place still
              opens its doors. If you know better, say so — the correction goes on
              the row, and a confirmed fix moves that row&rsquo;s verified date to
              the day we checked.
            </>
          ) : (
            <>
              Tell us what is wrong and where. No account, no sign-in, and no email
              needed unless you want one. The message goes to our inbox first, so a
              report is never kept only in the site&rsquo;s store.
            </>
          )}
        </p>

        {(label || page) && (
          <div className="mt-8 rounded-2xl border border-ink/10 bg-white/60 p-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
              The row you came from
            </p>
            <p className="mt-1 font-display text-xl leading-tight">
              {label || page}
            </p>
            {page && (
              <p className="mt-1 font-mono text-[11px] text-muted">{page}</p>
            )}
          </div>
        )}

        <div className="mt-10">
          <ReportForm
            page={page}
            row={row}
            label={label}
            kind={kind}
            fallbackEmail={REPORT_EMAIL}
          />
        </div>

        <div className="mt-12 border-t border-ink/10 pt-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
            What happens next
          </p>
          <ol className="mt-3 space-y-2 text-sm leading-relaxed text-ink/75">
            <li>
              We check the claim against the source the row cites, or call the
              place where calling is possible.
            </li>
            <li>
              Confirmed: the row is rewritten and its verified date is set to
              that day. Unconfirmed: the card stays, and the note says what we
              could not verify.
            </li>
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-ink/75">
            A resolved correction is published on the{" "}
            <Link
              href="/corrections"
              className="underline decoration-ember underline-offset-2 hover:decoration-ink"
            >
              corrections log
            </Link>
            : the row, what was wrong and what we did — never your wording or
            your address.
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Nothing about you is stored unless you type an email, and then only
            that address. No account, no tracking script, no IP on the record.
          </p>
        </div>
      </div>
    </main>
  );
}
