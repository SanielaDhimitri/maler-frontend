import { Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar/Navbar.jsx";
import Footer from "./components/Footer/Footer.jsx";
import facade from "./apiFacade";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => facade.loggedIn());

  useEffect(() => {
    const channel = new BroadcastChannel("maler-auth");

    function handleMessage(event) {
      if (event.data === "logout") {
        setLoggedIn(false);
      }
    }

    channel.addEventListener("message", handleMessage);

    return () => channel.close();
  }, []);

  function handleLoginSuccess() {
    setLoggedIn(true);
  }

  async function login(email, password) {
    await facade.login(email, password);
    handleLoginSuccess();
  }

  function handleLogout() {
    facade.logout();
    setLoggedIn(false);
  }

  return (
    <>
      <Navbar loggedIn={loggedIn} onLogout={handleLogout} />

      <main>
        <Outlet context={{ handleLoginSuccess, login }} />
      </main>

      <Footer />
    </>
  );
}