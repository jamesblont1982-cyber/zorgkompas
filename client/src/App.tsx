import { lazy, Suspense } from "react";
import { useLocation } from "wouter";
import { Header } from "./components/site/Shell";

const Home = lazy(() => import("./pages/Home"));
const EmployeePortal = lazy(() => import("./pages/EmployeePortal"));
const DiscoveryPrototype = lazy(() => import("./pages/DiscoveryPrototype"));
const StoryPage = lazy(() => import("./pages/StoryPage"));

function RouteLoading() {
  return (
    <>
      <Header />
      <main
        className="route-loading"
        role="status"
        aria-busy="true"
        aria-live="polite"
      >
        <span className="route-loading-mark" aria-hidden="true" />
        <span>Pagina laden…</span>
      </main>
    </>
  );
}

export default function App() {
  const [location] = useLocation();
  const isEmployeePortal =
    location === "/medewerkers" || location.startsWith("/medewerkers/onderdelen/");
  const isDiscoveryPrototype = location === "/ontdek-zorgkompas";
  const isStoryPage = location === "/mijn-verhaal";

  return (
    <Suspense fallback={<RouteLoading />}>
      {isDiscoveryPrototype ? <DiscoveryPrototype /> : isStoryPage ? <StoryPage /> : isEmployeePortal ? <EmployeePortal /> : <Home />}
    </Suspense>
  );
}
