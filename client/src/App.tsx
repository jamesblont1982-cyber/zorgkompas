import Home from "./pages/Home";
import EmployeePortal from "./pages/EmployeePortal";
import { useLocation } from "wouter";

export default function App() {
  const [location] = useLocation();
  return location === "/medewerkers" ? <EmployeePortal /> : <Home />;
}
