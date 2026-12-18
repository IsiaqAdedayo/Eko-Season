import { ISSUES, type CorrectionDraft } from "./corrections";
import { REPORT_EMAIL } from "./site";

/**
 * Server-only. Sends a report to the guide's inbox with one HTTP call, so the
 * reader's message arrives as mail and needs no account on either side.
 *
 * Resend is used because it is one POST and needs no package. Set
 * `RESEND_API_KEY` to turn it on; set `REPORT_FROM` to a verified sender once
 * a domain is verified (the default only delivers to the account owner's own
 * address, which is all one inbox needs).
 */
const ENDPOINT = "https://api.resend.com/emails";

export const mailConfigured = () => Boolean(process.env.RESEND_API_KEY);

/** Plain text, so the mail reads the same in any client. */
function bodyOf(draft: CorrectionDraft, id: string) {
  const site =
    process.env.NEXT_SITE_URL ?? process.env.NEXT_PUBLIC_BASE_URL ?? "";
  const page = draft.page ? `${site}${draft.page}` : "(not given)";

  return [
    // The form's own wording, so the mail cannot name an issue differently.
    `Issue: ${ISSUES.find((item) => item.id === draft.issue)?.label ?? draft.issue}`,
    `Page: ${page}`,
    draft.label
      ? `Row: ${draft.label}${draft.row ? ` (${draft.row})` : ""}`
      : `Kind: ${draft.kind}`,
    `Reference: ${id}`,
    "",
    draft.detail,
    "",
    draft.email ? `Reply to: ${draft.email}` : "No reply address was given.",
  ].join("\n");
}

/**
 * Throws when the provider refuses the message, so the route can say the mail
 * did not go out instead of showing a success the reader cannot rely on.
 */
export async function sendReportEmail(draft: CorrectionDraft, id: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("mail-not-configured");

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.REPORT_FROM ?? "Eko Season <onboarding@resend.dev>",
      to: [REPORT_EMAIL],
      subject: `Report — ${draft.label || draft.page || "a row"} (${id})`,
      text: bodyOf(draft, id),
      // So a reply goes to the reader, not to the sending domain.
      ...(draft.email ? { reply_to: draft.email } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`mail-failed ${response.status} ${detail.slice(0, 200)}`);
  }

  // The provider's own id, logged so a send can be traced from the log alone.
  const sent = (await response.json().catch(() => ({}))) as { id?: string };
  console.log(`report mail sent: ${sent.id ?? "(no id)"}`);
}
