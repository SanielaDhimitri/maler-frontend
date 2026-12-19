//beskyter siden efter roler
import { Navigate, Outlet } from "react-router-dom";
import facade from "../apiFacade";

export default function ProtectedRoute({ role }) {
  const tokenData = facade.getTokenData();

  // Kræver en gyldig token, der ikke er udløbet.
  if (
    !tokenData ||
    !tokenData.exp ||
    tokenData.exp * 1000 <= Date.now()
  ) {
    return <Navigate to="/login" replace />;
  }

  // Kontrollerer brugerens rolle.
  if (!facade.hasUserAccess(role)) {
    //http://localhost:5173/admin/brugere
    return <h1>403 – Du har ikke adgang til denne side.</h1>;
  }

  return <Outlet />;
}
