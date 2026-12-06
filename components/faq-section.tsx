/**
 * Visible FAQ block. The JSON-LD on these pages is built from the same array
 * (`faqLd(FAQ)`), so a question can never be described to Google without being
 * on the page: Google's FAQ rules require the marked-up answer to be visible.
 */
export function FaqSection({
  items,
  title,
}: {
  items: { question: string; answer: string }[];
  title: string;
}) {
  return (
    <section className="mt-14" id="faq">
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
        {items.map((item) => (
          <div key={item.question} className="py-5">
            <h3 className="text-base font-medium leading-snug">
              {item.question}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/75">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
