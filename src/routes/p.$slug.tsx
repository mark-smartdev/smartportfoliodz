import { createFileRoute, notFound } from "@tanstack/react-router";
import { PortfolioView } from "@/components/portfolio-view";
import { getPublicPortfolio } from "@/lib/portfolio.functions";
import { parseContent, pageHead } from "@/lib/portfolio";
export const Route = createFileRoute("/p/$slug")({
  loader: async ({ params }) => {
    const p = await getPublicPortfolio({ data: params.slug });
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return pageHead("Portfolio unavailable — Folio Studio", "This portfolio is not available.");
    const c = parseContent(loaderData.content);
    const head = pageHead(`${c.name} — ${c.headline}`, c.bio);
    return {
      ...head,
      meta: [
        ...head.meta,
        ...(c.avatar.startsWith("https://")
          ? [
              { property: "og:image", content: c.avatar },
              { name: "twitter:image", content: c.avatar },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: `/p/${loaderData.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: c.name,
            jobTitle: c.headline,
            description: c.bio,
          }),
        },
      ],
    };
  },
  component: PublicPortfolio,
});
function PublicPortfolio() {
  const p = Route.useLoaderData();
  return (
    <div className="max-w-6xl mx-auto">
      <PortfolioView
        content={parseContent(p.content)}
        projects={p.projects}
        theme={p.theme}
        portfolioId={p.id}
      />
    </div>
  );
}
