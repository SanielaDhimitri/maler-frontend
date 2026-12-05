import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, useOutletContext } from "react-router-dom";
import "./index.css";
import "bootstrap-icons/font/bootstrap-icons.css";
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


function LoginRoute() {
  const { login } = useOutletContext();

  return <Login login={login} />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <ThemeProvider>
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ErrorBoundary>
              <App />
            </ErrorBoundary>
          }
        >
          <Route index element={<HomePage />} />
          <Route path="tilbud" element={<WorkRequestForm />} />
          <Route path="ydelser" element={<Services />} />
          <Route path="admin/ydelser" element={<AdminServices />} />
          <Route path="admin/ydelser/:serviceId/slet" element={<DeleteService />} />
          <Route path="opret-konto" element={<Register />} />
          <Route path="login" element={<LoginRoute />} />
          <Route path="medlem" element={<Member />} />
          <Route path="medlem/tilbud/:offerId" element={<UserOffers />} />
          <Route path="medlem/anmodning/ny" element={<MemberWorkRequests />} />
          <Route path="admin" element={<AdminHome />} />
          <Route path="admin/brugere" element={<AdminUsers />} />
          <Route path="admin/anmodninger" element={<AdminRequests />} />
          <Route path="admin/anmodninger/:requestId/tilbud" element={<AdminOffers />} />
          <Route path="admin/anmodninger/:requestId/slet" element={<DeleteWorkRequest />} />
          <Route path="admin/brugere/:userId/slet" element={<DeleteUser />} />
          <Route path="admin/brugere/:userId/rediger" element={<AdminEditProfile />} />
          <Route path="*" element={<h1>404 – Siden blev ikke fundet</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  </ThemeProvider>
);