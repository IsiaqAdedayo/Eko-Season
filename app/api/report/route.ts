import { NextResponse, type NextRequest } from "next/server";
import { validateCorrection } from "../../../lib/corrections";
import { addCorrection } from "../../../lib/correction-store";

export const runtime = "nodejs";

/**
 * Correction intake.
 *
 * Stores only what the reader typed: the issue, the row, the detail and — if
 * they chose to — an email. No IP, user agent, referrer or cookie is read or
 * recorded, so an anonymous correction stays anonymous.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }

  // Honeypot: a filled field means a bot. Accept quietly, store nothing.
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

  try {
    const record = await addCorrection(parsed.value);
    return NextResponse.json({ id: record.id }, { status: 201 });
  } catch {
    // Read-only filesystem (a serverless deploy). Say so rather than dropping
    // the correction on the floor; the form offers to send it as mail instead.
    return NextResponse.json({ error: "store-unavailable" }, { status: 503 });
  }
}

/** Old /api/report?page=… links from the mailto era land on the form. */
export function GET(request: NextRequest) {
  const target = new URL("/report", request.url);
  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.set(key, value);
  });
  return NextResponse.redirect(target, 308);
}
