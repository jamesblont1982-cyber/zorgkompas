/** Vite emits one CSS file for each lazy page module. Load the matching public
 * or employee stylesheet in SSR HTML before first paint, not after its JS arrives. */
export function applyRouteStyles(template: string, requestPath: string, assets: string[]) {
  const pathname = requestPath.split(/[?#]/, 1)[0];
  const module = pathname === "/medewerkers" || pathname.startsWith("/medewerkers/onderdelen/")
    ? "EmployeePortal" : "Home";
  const files = assets.filter(file => new RegExp(`^${module}-[A-Za-z0-9_-]+\\.css$`).test(file)).sort();
  const links = files.filter(file => !template.includes(`href="/assets/${file}"`))
    .map(file => `<link rel="stylesheet" href="/assets/${file}">`).join("\n");
  return links ? template.replace(/<\/head\s*>/i, `${links}\n</head>`) : template;
}
