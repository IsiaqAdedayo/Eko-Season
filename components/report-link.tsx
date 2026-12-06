import Link from "next/link";
import type { CorrectionKind } from "../lib/corrections";

export function ReportLink({
  page,
  row,
  label,
  kind = "page",
}: {
  page: string;
  row?: string;
  label?: string;
  kind?: CorrectionKind;
}) {
  const params = new URLSearchParams({ page, kind });
  if (row) params.set("row", row);
  if (label) params.set("label", label);

  return (
    <Link
      href={`/report?${params.toString()}`}
      className="text-[11px] leading-none underline decoration-dash decoration-ink/25 underline-offset-2 hover:decoration-current"
    >
      Something wrong here?
    </Link>
  );
}
