import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import facade from "../../apiFacade";
import logo from "../../assets/logo.png";
import styles from "./Navbar.module.css";

export default function Navbar({ loggedIn, onLogout }) {
  const navigate = useNavigate();
  const token = loggedIn ? facade.getToken() : null;
  const roles = token ? facade.getUserRoles() : [];
  const isAdmin = roles.includes("ADMIN");
  const isMember = roles.includes("MEDLEM");
  const memberToken = isMember && !isAdmin ? token : null;

  const [memberProfile, setMemberProfile] = useState(null);

  useEffect(() => {
    if (!memberToken) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function loadProfile() {
      try {
        // Hent navnet på det indloggede medlem.
        const user = await facade.fetchFromServer("/users/me", {
          signal,
          jwt: memberToken,
        });

        if (!signal.aborted) {
          setMemberProfile({ token: memberToken, name: user?.navn ?? "" });
        }
      } catch (error) {
        if (!signal.aborted) {
          console.error("Kunne ikke hente brugerens navn:", error);
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, [memberToken]);

  const accountPath = isAdmin ? "/admin" : "/medlem";
  const memberName =
    memberProfile?.token === memberToken ? memberProfile.name : "";

  function handleLogout() {
    onLogout();
    setMemberProfile(null);

    // Giv andre åbne faner besked om logout.
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel("maler-auth");
      channel.postMessage("logout");
      channel.close();
    }

    navigate("/", { replace: true });
  }

  return (
    <nav className={styles.navbar} aria-label="Hovedmenu">
      <img src={logo} alt="Maler & Håndværk" className={styles.logo} />

      <div className={`${styles.menuLinks} gap-2`}>
        <Link to="/" className={styles.ydelserButton}>
          Forside
        </Link>
        <Link to="/ydelser" className={styles.ydelserButton}>
          Ydelser
        </Link>
      </div>

      <div className={`${styles.account} gap-2`}>
        <a href="tel:+4527822320" className={styles.ydelserButton}>
          27 82 23 20
        </a>

        {loggedIn ? (
          <>
            <button
              type="button"
              className={styles.ydelserButton}
              onClick={() => navigate(accountPath)}
            >
              {isAdmin ? "Admin" : memberName || "Min profil"}
            </button>

            <button
              type="button"
              className={`${styles.ydelserButton} ${styles.logoutButton}`}
              onClick={handleLogout}
            >
              Log ud
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={styles.ydelserButton}
              onClick={() => navigate("/login")}
            >
              Log ind
            </button>

            <button
              type="button"
              className={styles.ydelserButton}
              onClick={() => navigate("/opret-konto")}
            >
              Opret konto
            </button>
          </>
        )}
      </div>
    </nav>
  );
}