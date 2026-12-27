import { lazy, Suspense } from "react";
import { useLocation } from "wouter";
import { Header } from "./components/site/Shell";
import { SeasonalHolidayPopup } from "./components/site/SeasonalHolidayPopup";
import { GoogleAnalytics } from "./components/site/GoogleAnalytics";
import { CookieBanner } from "./components/site/CookieBanner";

const Home = lazy(() => import("./pages/Home"));
const EmployeePortal = lazy(() => import("./pages/EmployeePortal"));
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
  const isStoryPage = location === "/mijn-verhaal";

  return (
    <Suspense fallback={<RouteLoading />}>
      {isStoryPage ? <StoryPage /> : isEmployeePortal ? <EmployeePortal /> : <Home />}
      {location === "/" && <SeasonalHolidayPopup />}
      <CookieBanner />
      <GoogleAnalytics />
    </Suspense>
  );
}
