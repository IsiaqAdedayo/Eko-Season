"use client";

import { useState } from "react";
import { ISSUES, type CorrectionKind, type IssueId } from "../lib/corrections";

type Props = {
  page: string;
  row: string;
  label: string;
  kind: CorrectionKind;
  /** Used only if the store cannot accept the correction. */
  fallbackEmail: string;
};

export function ReportForm({ page, row, label, kind, fallbackEmail }: Props) {
  const [issue, setIssue] = useState<IssueId>("closed");
  const [detail, setDetail] = useState("");
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [reference, setReference] = useState<string | null>(null);
  const [emailed, setEmailed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tooShort = detail.trim().length < 10;

  const fallbackHref = () => {
    const issueLabel =
      ISSUES.find((item) => item.id === issue)?.label ?? "Correction";
    const body = [
      `Issue: ${issueLabel}`,
      `Page: ${page || "(not given)"}`,
      label ? `Row: ${label}${row ? ` (${row})` : ""}` : "",
      "",
      detail.trim(),
      email ? `\nReply to: ${email}` : "",
    ]
      .filter((line) => line !== "")
      .join("\n");

    return `mailto:${fallbackEmail}?subject=${encodeURIComponent(
      `Correction — ${label || page || "a row"}`,
    )}&body=${encodeURIComponent(body)}`;
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (tooShort || status === "sending") return;

    setStatus("sending");
    setError(null);

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ issue, page, row, label, kind, detail, email, website: trap }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
        emailed?: boolean;
        error?: string;
      };

      if (response.status === 201) {
        setReference(data.id ?? null);
        setEmailed(Boolean(data.emailed));
        setStatus("done");
        return;
      }

      // 503: no mail and no store. 502: a mail key is set but the message did
      // not go out — both are handled by the fallback block below.
      if (response.status === 503) {
        setError("store-unavailable");
        setStatus("error");
        return;
      }

      setError(data.error ?? "That did not go through.");
      setStatus("error");
    } catch {
      setError("network");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white/70 p-6">
        <p className="font-display text-2xl leading-tight">Got it.</p>
        {emailed && (
          <p className="mt-3 text-sm leading-relaxed text-ink/80">
            The message is in our inbox.
          </p>
        )}
        <p className="mt-3 text-sm leading-relaxed text-ink/80">
          We will check this against the source the row cites. If it holds, the
          row is fixed and its verified date moves to the day we checked it. If
          it does not, the card stays as it is.
        </p>
        {reference && reference !== "ignored" && (
          <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-muted">
            Reference {reference}
          </p>
        )}
        {email && (
          <p className="mt-3 text-sm text-ink/70">
            We will use {email} only if we need one clarifying question.
          </p>
        )}
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Confirmed fixes appear on the{" "}
          <a
            href="/corrections"
            className="underline decoration-ink/30 underline-offset-2 hover:text-ink"
          >
            corrections log
          </a>
          , with the date the row was re-checked.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset>
        <legend className="text-[11px] uppercase tracking-[0.2em] text-muted">
          What is wrong
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {ISSUES.map((item) => (
            <label
              key={item.id}
              className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm transition ${
                issue === item.id
                  ? "border-ink bg-ink text-cream"
                  : "border-ink/15 bg-white/60 text-ink hover:border-ink/40"
              }`}
            >
              <input
                type="radio"
                name="issue"
                value={item.id}
                checked={issue === item.id}
                onChange={() => setIssue(item.id)}
                className="sr-only"
              />
              {item.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="detail"
          className="text-[11px] uppercase tracking-[0.2em] text-muted"
        >
          What should we know
        </label>
        <textarea
          id="detail"
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
          rows={5}
          maxLength={2000}
          placeholder="Closed since October — the shutters are down and the number does not connect. The shop next door says they moved to Admiralty Way."
          className="mt-2 w-full rounded-xl border border-ink/15 bg-white/70 p-3 text-sm leading-relaxed outline-none focus:border-ink/40"
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>
            What you saw, and where you saw it — a date, a sign, a phone call.
          </span>
          <span>{detail.trim().length}/2000</span>
        </div>
      </div>

      <div>
        <label
          htmlFor="email"
          className="text-[11px] uppercase tracking-[0.2em] text-muted"
        >
          Email (optional)
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder="Only if you want a reply"
          className="mt-2 w-full rounded-xl border border-ink/15 bg-white/70 p-3 text-sm outline-none focus:border-ink/40"
        />
        <p className="mt-1 text-[11px] text-muted">
          Leave it blank and the correction is anonymous — we keep no name,
          address or IP either way.
        </p>
      </div>

      {/* Honeypot, hidden from readers. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          tabIndex={-1}
          autoComplete="off"
          value={trap}
          onChange={(event) => setTrap(event.target.value)}
        />
      </div>

      {status === "error" && (
        <div className="rounded-xl border border-ember/30 bg-ember/5 p-4 text-sm">
          {error === "store-unavailable" ? (
            <>
              <p>
                The site cannot take corrections from this deployment, so
                nothing was saved. Send it as mail and it reaches the same
                place:
              </p>
              <a
                href={fallbackHref()}
                className="mt-2 inline-block underline decoration-ember underline-offset-2"
              >
                Send this correction by email
              </a>
            </>
          ) : error === "network" || error === "mail-failed" ? (
            <p>
              That did not reach us — your message is still in this box. Try
              again in a moment, or{" "}
              <a
                href={fallbackHref()}
                className="underline decoration-ember underline-offset-2"
              >
                send it by email
              </a>
              .
            </p>
          ) : (
            <p>{error}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={tooShort || status === "sending"}
          className="rounded-full bg-ink px-5 py-2.5 text-sm text-cream transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          {status === "sending" ? "Sending…" : "Send correction"}
        </button>
        <span className="text-[11px] text-muted">
          {tooShort
            ? "A sentence is enough."
            : "No account, no sign-in."}
        </span>
      </div>
    </form>
  );
}
