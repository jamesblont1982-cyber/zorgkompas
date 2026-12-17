import { pages, site } from "./site";

export function pageSchema(pathname: string) {
  const absolute = (path: string) => new URL(path, site.origin).href;
  const page = pages[pathname];
  const parent = pathname.startsWith("/locaties/") ? "/locaties" : "/";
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

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
