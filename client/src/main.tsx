import { createRoot, hydrateRoot } from "react-dom/client";
import { QueryClient } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import App from "./App";
import "./index.css";
import "./components/site/HomeRenewal.css";
import "./components/site/SubpageHero.css";
import "./components/site/Refinement.css";
import { trpc } from "./lib/trpc";
import { PageLoadBoundary } from "./components/site/PageLoadBoundary";
import { showPageLoadRecovery } from "./lib/page-load-recovery";

const queryClient = new QueryClient();
const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "/api/trpc",
      transformer: superjson,
    }),
  ],
});

const root = document.getElementById("root")!;
const application = (
  <trpc.Provider client={trpcClient} queryClient={queryClient}>
    <PageLoadBoundary>
      <App />
    </PageLoadBoundary>
  </trpc.Provider>
);

// Resolve the active route chunk before hydration. SSR content remains visible
// during this short step, so route splitting does not create a white flash.
void import(
  window.location.pathname === "/medewerkers" ||
    window.location.pathname.startsWith("/medewerkers/onderdelen/") ||
    window.location.pathname === "/medewerkers/wachtwoord-vergeten" ||
    window.location.pathname.startsWith("/medewerkers/wachtwoord-reset/") ||
    window.location.pathname.startsWith("/medewerkers/uitnodiging/")
    ? "./pages/EmployeePortal"
    : "./pages/Home"
).then(() => {
  document.getElementById("initial-loading")?.remove();
  if (root.hasChildNodes()) {
    hydrateRoot(root, application);
  } else {
    createRoot(root).render(application);
  }
}).catch(showPageLoadRecovery);
