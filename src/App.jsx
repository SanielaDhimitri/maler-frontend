import { Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar/Navbar.jsx";
import Footer from "./components/Footer/Footer.jsx";
import facade from "./apiFacade";
import styles from "./App.module.css";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => facade.loggedIn());

  useEffect(() => {
    const channel = new BroadcastChannel("maler-auth");
//addEventListener=higher-order funksion=tag en funk som arg .handleMessage=callback, der kaldes når der kommer en besked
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
    await facade.login(email, password);   //login
    handleLoginSuccess();
  }

  function handleLogout() {
 facade.logout();
sessionStorage.removeItem("memberWorkRequestDraft");
setLoggedIn(false);
  }

  return (
    <div className={styles.app}>
      <Navbar loggedIn={loggedIn} onLogout={handleLogout} />

      <main>
        {/* Viser den valgte undersiderute. */}
        <Outlet context={{ handleLoginSuccess, login }} />
      </main>

      <Footer />
    </div>
  );
}
