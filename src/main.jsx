import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";

import App from "./App.jsx";
import HomePage from "./components/HomePage/HomePage.jsx";
import WorkRequestForm from "./components/WorkRequestForm/WorkRequestForm.jsx";
import Services from "./components/Services/Services.jsx";
import Register from "./components/Register/Register.jsx";
import Login from "./components/Login/Login.jsx";
import Member from "./components/Member/Member.jsx";
import EditProfile from "./components/EditProfile/EditProfile.jsx";
import AdminHome from "./components/AdminHome/AdminHome.jsx";
import AdminBrugere from "./components/AdminBrugere/AdminBrugere.jsx";
import AdminRequests from "./components/AdminRequests/AdminRequests.jsx";
import AdminTilbud from "./components/AdminTilbud/AdminTilbud.jsx";
import AnmodigSlet from "./components/AnmodigSlet/AnmodigSlet.jsx";
import UsersTilbud from "./components/UsersTilbud/UsersTilbud.jsx";
import WrMedlem from "./components/WrMedlem/WrMedlem.jsx";
import SletYdelse from './components/SletYdelse/SletYdelse.jsx';
import AdminServices from "./components/AdminServices/AdminServices.jsx";
import SletUser from './components/SletUser/SletUser.jsx';

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />}>
        <Route index element={<HomePage />} />
        <Route path="tilbud" element={<WorkRequestForm />} />
        <Route path="ydelser" element={<Services />} />
        <Route path="admin/ydelser" element={<AdminServices />} />
        <Route path="admin/ydelser/:serviceId/slet" element={<SletYdelse />} />
        <Route path="opret-konto" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="medlem" element={<Member />} />
        <Route path="medlem/rediger" element={<EditProfile />} />
        <Route path="medlem/tilbud/:offerId" element={<UsersTilbud />} />
        <Route path="medlem/anmodning/ny" element={<WrMedlem />} />
        <Route path="admin" element={<AdminHome />} />
        <Route path="admin/brugere" element={<AdminBrugere />} /> 
        <Route path="admin/anmodninger" element={<AdminRequests />} />
        <Route path="admin/anmodninger/:requestId/tilbud" element={<AdminTilbud />}/>
        <Route path="admin/anmodninger/:requestId/slet"element={<AnmodigSlet />}/>
      <Route path="/admin/brugere/:userId/slet" element={<SletUser />} />
      </Route>
    </Routes>
  </BrowserRouter>
);