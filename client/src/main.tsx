import { createRoot, hydrateRoot } from "react-dom/client";
import { QueryClient } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import App from "./App";
import "./index.css";
import { trpc } from "./lib/trpc";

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
    <App />
  </trpc.Provider>
);

// Resolve the active route chunk before hydration. SSR content remains visible
// during this short step, so route splitting does not create a white flash.
void import(
  window.location.pathname === "/medewerkers" ||
    window.location.pathname.startsWith("/medewerkers/onderdelen/")
    ? "./pages/EmployeePortal"
    : "./pages/Home"
).finally(() => {
  document.getElementById("initial-loading")?.remove();
  if (root.hasChildNodes()) {
    hydrateRoot(root, application);
  } else {
    createRoot(root).render(application);
  }
});
