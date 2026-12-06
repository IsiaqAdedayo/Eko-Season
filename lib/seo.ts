import { SITE_URL } from "./site";

export type Crumb = { name: string; path: string };

/**
 * BreadcrumbList for pages that sit below the top level. Search engines use it
 * to show the parent trail in a result instead of the raw URL, and it costs one
 * script tag because JsonLd serialises it.
 */
export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

/**
 * FAQPage for the practical pages. Only use this for questions the page
 * actually answers in visible text — a marked-up answer that is not on the
 * page is a policy violation, not a trick.
 */
export function faqLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
