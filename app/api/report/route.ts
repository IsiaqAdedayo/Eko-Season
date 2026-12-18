import { NextResponse, type NextRequest } from "next/server";
import { validateCorrection } from "../../../lib/corrections";
import { addCorrection } from "../../../lib/correction-store";
import { mailConfigured, sendReportEmail } from "../../../lib/mail";

export const runtime = "nodejs";

/** A reference the reader can quote, in the mail and in the file record. */
const reference = () => {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `c-${day}-${Math.random().toString(36).slice(2, 6)}`;
};

/**
 * Report intake.
 *
 * The message goes to the guide's inbox when a mail key is set, so the form
 * delivers mail directly and needs no account from the reader. It is also
 * written to the corrections store — Postgres when a database is configured,
 * `data/corrections.json` otherwise — which is what `npm run corrections` and
 * the public log read. Losing the store record is a smaller loss than losing
 * the message, so a mail that went out still counts as sent.
 *
 * Only what the reader typed is used: the issue, the row, the detail and — if
 * they chose to — an email. No IP, user agent, referrer or cookie is read or
 * recorded.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }

  // Honeypot: a filled field means a bot. Accept quietly, send nothing.
  if (body && typeof body === "object") {
    const trap = (body as Record<string, unknown>).website;
    if (typeof trap === "string" && trap.trim()) {
      return NextResponse.json({ id: "ignored" }, { status: 201 });
    }
  }

  const parsed = validateCorrection(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const id = reference();
  const emailed = mailConfigured();

  if (emailed) {
    try {
      await sendReportEmail(parsed.value, id);
    } catch (error) {
      console.error("report mail failed:", error);
      return NextResponse.json({ error: "mail-failed" }, { status: 502 });
    }
  }

  try {
    // The same reference the mail carries, so both records answer to it.
    await addCorrection(parsed.value, id);
  } catch {
    // The store could not be written. The mail, if one went out, already has
    // the report; without mail there is nothing to promise.
    if (!emailed) {
      return NextResponse.json({ error: "store-unavailable" }, { status: 503 });
    }
  }

  return NextResponse.json({ id, emailed }, { status: 201 });
}

/** Old /api/report?page=… links from the mailto era land on the form. */
export function GET(request: NextRequest) {
  const target = new URL("/report", request.url);
  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.set(key, value);
  });
  return NextResponse.redirect(target, 308);
}
