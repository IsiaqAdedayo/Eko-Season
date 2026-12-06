/**
 * A correction is a reader telling us one row is wrong. It is deliberately
 * small: what is wrong, which row, and a detail field the maintainer can act
 * on. Nothing identifies the reader unless they type an email, and the store
 * never records IP, user agent, referrer or cookies.
 */

export const ISSUES = [
  { id: "closed", label: "It has closed" },
  { id: "moved", label: "It has moved" },
  { id: "price", label: "The price is wrong" },
  { id: "date", label: "The date or time is wrong" },
  { id: "address", label: "The address is wrong" },
  { id: "unsafe", label: "Something unsafe or a scam" },
  { id: "other", label: "Something else" },
] as const;

export type IssueId = (typeof ISSUES)[number]["id"];

export type CorrectionKind = "place" | "show" | "movie" | "page";

export type CorrectionDraft = {
  issue: IssueId;
  kind: CorrectionKind;
  /** The route the reader was on, e.g. "/places/quilox". */
  page: string;
  /** The row's id in the data files, when there is one. */
  row: string;
  /** Human label for the row, so the record reads without a lookup. */
  label: string;
  detail: string;
  email: string | null;
};

export type Validation =
  | { ok: true; value: CorrectionDraft }
  | { ok: false; error: string };

export const MIN_DETAIL = 10;
export const MAX_DETAIL = 2000;

const isIssue = (value: unknown): value is IssueId =>
  ISSUES.some((issue) => issue.id === value);

const clean = (value: unknown, max: number): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** Deliberately loose: the address is only ever used to reply to a human. */
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function validateCorrection(input: unknown): Validation {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Send a JSON object." };
  }

  const body = input as Record<string, unknown>;

  if (!isIssue(body.issue)) {
    return { ok: false, error: "Pick what is wrong." };
  }

  const detail = clean(body.detail, MAX_DETAIL);
  if (detail.length < MIN_DETAIL) {
    return {
      ok: false,
      error: `Add a little detail — at least ${MIN_DETAIL} characters.`,
    };
  }

  const page = clean(body.page, 200);
  if (page && !page.startsWith("/")) {
    return { ok: false, error: "The page must be a path beginning with /." };
  }

  const email = clean(body.email, 254);
  if (email && !looksLikeEmail(email)) {
    return { ok: false, error: "That email address does not look right." };
  }

  return {
    ok: true,
    value: {
      issue: body.issue,
      kind: ["place", "show", "movie", "page"].includes(String(body.kind))
        ? (body.kind as CorrectionKind)
        : "page",
      page,
      row: clean(body.row, 120),
      label: clean(body.label, 120),
      detail,
      // Absent stays absent: we do not invent a contact address.
      email: email || null,
    },
  };
}
