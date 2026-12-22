import ReactDOM from "react-dom/client";
import { BrowserRouter,Routes, Route, useOutletContext} from "react-router-dom";
import "./index.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./context/global.css";
import React from "react";

import App from "./App.jsx";
import HomePage from "./components/HomePage/HomePage.jsx";
import WorkRequestForm from "./components/WorkRequestForm/WorkRequestForm.jsx";
import Services from "./components/Services/Services.jsx";
import Register from "./components/Register/Register.jsx";
import Login from "./components/Login/Login.jsx";
import Member from "./components/Member/Member.jsx";
import AdminHome from "./components/AdminHome/AdminHome.jsx";
import AdminUsers from "./components/AdminUsers/AdminUsers.jsx";
import AdminRequests from "./components/AdminRequests/AdminRequests.jsx";
import AdminOffers from "./components/AdminOffers/AdminOffers.jsx";
import DeleteWorkRequest from "./components/DeleteWorkRequest/DeleteWorkRequest.jsx";
import UserOffers from "./components/UserOffers/UserOffers.jsx";
import MemberWorkRequests from "./components/MemberWorkRequests/MemberWorkRequests.jsx";
import DeleteService from "./components/DeleteService/DeleteService.jsx";
import AdminServices from "./components/AdminServices/AdminServices.jsx";
import DeleteUser from "./components/DeleteUser/DeleteUser.jsx";
import AdminEditProfile from "./components/AdminEditProfile/AdminEditProfile.jsx";
import ErrorBoundary from "../errors/ErrorBoundary.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

//En rute fortæller React Router, hvilken komponent der skal vises på skærmen, når brugeren åbner en bestemt adresse.
function LoginRoute() {
  const { login } = useOutletContext();

  return <Login login={login} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
   {/* Forbinder React Router med browseren */}
    <BrowserRouter>
   {/* Samler appens ruter */}
<Routes>
   {/* Route forbinder URL med komponent */}
    <Route path="/" element={
      <ErrorBoundary>
        {/* Viser en fejlbesked ved renderingsfejl */}
        <App />
      </ErrorBoundary>
    }
  >
           {/* Nested routes: child routes inside the parent route , der deler loyout og Outlet viser det*/}
           {/* Kun brugere med rollen MEDLEM har adgang. */}
  <Route element={<ProtectedRoute role="MEDLEM" />}>
  <Route path="medlem" element={<Member />} />
  <Route path="medlem/tilbud/:offerId" element={<UserOffers />} />
  <Route path="medlem/anmodning/ny" element={<MemberWorkRequests />} />
  </Route>

          {/* Kun brugere med rollen ADMIN har adgang. */}
  <Route element={<ProtectedRoute role="ADMIN" />}>
  <Route path="admin" element={<AdminHome />} />
  <Route path="admin/ydelser" element={<AdminServices />} />
  <Route path="admin/ydelser/:serviceId/slet"element={<DeleteService />} />
  <Route path="admin/brugere" element={<AdminUsers />} />
  <Route path="admin/anmodninger" element={<AdminRequests />} />
  <Route path="admin/anmodninger/:requestId/tilbud" element={<AdminOffers />} />
  <Route path="admin/anmodninger/:requestId/slet" element={<DeleteWorkRequest />}/>
  <Route path="admin/brugere/:userId/slet" element={<DeleteUser />}/>
  <Route path="admin/brugere/:userId/rediger" element={<AdminEditProfile />}/>
</Route>
          {/* Viser startsiden på URL */}
            <Route index element={<HomePage />} />
            <Route path="tilbud" element={<WorkRequestForm />} />
            <Route path="ydelser" element={<Services />} />
            <Route path="opret-konto" element={<Register />} />
            <Route path="login" element={<LoginRoute />} />
            <Route path="*" element={<h1>404 – Siden blev ikke fundet</h1>} />   {/* unmatched URLs */}
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
);
