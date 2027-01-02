import { pages, site } from "./site";
import { knowledgeArticleByPath } from "./knowledge-articles";

export function pageSchema(pathname: string) {
  const absolute = (path: string) => new URL(path, site.origin).href;
  const page = pages[pathname];
  const parent = pathname.startsWith("/locaties/")
    ? "/locaties"
    : knowledgeArticleByPath.has(pathname)
      ? "/kennisplein"
      : "/";
  const trail =
    pathname === "/"
      ? ["/"]
      : parent === "/"
        ? ["/", pathname]
        : ["/", parent, pathname];
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${absolute(pathname)}#webpage`,
      url: absolute(pathname),
      name: page.title,
      description: page.description,
      inLanguage: "nl-NL",
      about: { "@id": `${absolute("/")}#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: trail.map((path, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: path === "/" ? "Home" : pages[path].eyebrow,
        item: absolute(path),
      })),
    },
  ];

  if (pathname === "/") {
    graph.push({
      "@type": "WebSite",
      "@id": `${absolute("/")}#website`,
      url: absolute("/"),
      name: site.name,
      inLanguage: "nl-NL",
      publisher: { "@id": `${absolute("/")}#organization` },
    });
    graph.push({
      "@type": "Service",
      name: "Jeugdzorg en begeleiding voor jongeren",
      serviceType: "Jeugdhulp",
      areaServed: {
        "@type": "AdministrativeArea",
        name: "Gelderland",
      },
      provider: { "@id": `${absolute("/")}#organization` },
    });
  }

  const article = knowledgeArticleByPath.get(pathname);
  if (article) {
    graph.push({
      "@type": "Article",
      "@id": `${absolute(pathname)}#article`,
      headline: article.h1,
      description: article.description,
      mainEntityOfPage: { "@id": `${absolute(pathname)}#webpage` },
      image: absolute(article.image),
      author: { "@id": `${absolute("/")}#organization` },
      publisher: { "@id": `${absolute("/")}#organization` },
      inLanguage: "nl-NL",
    });
    graph.push({
      "@type": "FAQPage",
      "@id": `${absolute(pathname)}#faq`,
      mainEntity: article.faq.map(item => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
