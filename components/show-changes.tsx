import Link from "next/link";
import changes from "../data/show-changes.json";

/**
 * What the last scrape changed.
 *
 * The refresh already compares the file it wrote with the file before it, so
 * the work of noticing a new show or a moved date is done. This prints it,
 * which is the part a reader can use — and the part that shows the calendar is
 * alive this week rather than last month's.
 *
 * Only the last run is kept, and only for a week: an old "new" is not news.
 */
export function ShowChanges({ className = "" }: { className?: string }) {
  const data = changes as {
    generatedAt: string | null;
    added: { id: string; title: string; date: string }[];
    moved: { id: string; title: string; date: string; fields: string[] }[];
  };

  if (!data.generatedAt) return null;
  const days = (Date.now() - Date.parse(data.generatedAt)) / 86_400_000;
  if (!Number.isFinite(days) || days > 7) return null;

  const added = data.added.filter((row) => row.id && row.title);
  const moved = data.moved.filter((row) => row.id && row.title);
  if (added.length === 0 && moved.length === 0) return null;

  return (
    <section className={`mt-8 ${className}`} aria-label="New this week">
      <p className="text-[11px] uppercase tracking-[0.2em] text-cream/55">
        New since{" "}
        {new Date(data.generatedAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
        })}
      </p>
      {/* One per line on a phone: a two-line title sat against the next entry
          and the underline ran into it, which read as overlapping text. */}
      <ul className="mt-2 flex flex-col gap-y-2 text-sm leading-relaxed text-cream/90 sm:flex-row sm:flex-wrap sm:gap-x-4">
        {added.slice(0, 6).map((row) => (
          <li key={row.id}>
            <Link
              href={`/shows/${row.id}`}
              className="underline decoration-cream/25 underline-offset-4 hover:decoration-cream"
            >
              {row.title}
            </Link>{" "}
            <span className="text-cream/55">
              {new Date(`${row.date}T12:00:00`).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })}
            </span>
          </li>
        ))}
      </ul>
      {moved.length > 0 && (
        <p className="mt-2 text-[11px] text-cream/55">
          {moved.length} listing{moved.length === 1 ? "" : "s"} changed date,
          venue or price on the same run.
        </p>
      )}
    </section>
  );
}
