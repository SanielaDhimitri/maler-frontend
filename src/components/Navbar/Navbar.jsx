import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import facade from "../../apiFacade";
import logo from "../../assets/logo.png";
import styles from "./Navbar.module.css";
import ThemeToggle from "../../context/ThemeToggle.jsx";
import LoggedIn from "../LoggedIn/LoggedIn.jsx";

export default function Navbar({ loggedIn, onLogout }) {
  const navigate = useNavigate();                                             //ny side
  const token = loggedIn ? facade.getToken() : null;                           //?if loget , get facade//: ellse
  const roles = token ? facade.getUserRoles() : [];
  const isAdmin = roles.includes("ADMIN");
  const isMember = roles.includes("MEDLEM");
  const memberToken = isMember && !isAdmin ? token : null;
//state der gemmer profil 
  const [memberProfile, setMemberProfile] = useState(null);

  useEffect(() => {
    if (!memberToken) return;
//klar gør,når logges ud, annuleres api-kaldet
    const controller = new AbortController();
    const { signal } = controller;

    async function loadProfile() {
      try {
       // Hent medlemmets profil og gem navnet til navbaren
        const user = await facade.fetchFromServer("/users/me", {
          signal,
          jwt: memberToken,
        });

        if (!signal.aborted) {//api kald ikke afdryd
          setMemberProfile({ token: memberToken, name: user?.navn ?? "" });//tag navn Anner eller ""
        }
      } catch (error) {
        //kun logges, hvis kaldet ikke er blevet afbrudt
        if (!signal.aborted) {
          console.error("Kunne ikke hente brugerens navn:", error);
        }
      }
    }

// Planlæg profilhentning, hvis kaldet ikke er afbrudt.
    queueMicrotask(() => {
      if (!signal.aborted) {
        void loadProfile();
      }
    });

   // Afbryd kaldet, når tokenet ændres, eller Navbar fjernes.
return () => controller.abort();
}, [memberToken]);

  const accountPath = isAdmin ? "/admin" : "/medlem";
  const memberName = memberProfile?.token === memberToken ? memberProfile.name : "";
const accountLabel = isAdmin
  ? "Admin"
  : memberToken
    ? <LoggedIn key={memberToken} loggedIn={true} token={memberToken} />
    : "Min profil";

  function handleLogout() {
    onLogout();
    setMemberProfile(null);

   // Opdater loginstatus i de andre faner.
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
          <ThemeToggle />
      </div>
//vises i navbar
      <NavbarAccount
        loggedIn={loggedIn}  //prop 
        accountLabel={accountLabel}
        onOpenAccount={() => navigate(accountPath)}
        onLogin={() => navigate("/login")}
        onRegister={() => navigate("/opret-konto")}
        onLogout={handleLogout}
      />
    </nav>
  );
}

function NavbarAccount({          //prop
  loggedIn,
  accountLabel,
  onOpenAccount,
  onLogin,
  onRegister,
  onLogout,
}) {
  return (
    <div className={`${styles.account} gap-2`}>
      <a href="tel:+4527822320" className={styles.ydelserButton}>
        27 82 23 20
      </a>
    

      {loggedIn ? (
        <>
          <button type="button"
            className={styles.ydelserButton}
            onClick={onOpenAccount} >
            {accountLabel}
          </button>

          <button
            type="button"
            className={`${styles.ydelserButton} ${styles.logoutButton}`}
            onClick={onLogout}
          >
            Log ud
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className={styles.ydelserButton}
            onClick={onLogin}
          >
            Log ind
          </button>

          <button
            type="button"
            className={styles.ydelserButton}
            onClick={onRegister}
          >
            Opret konto
          </button>
        </>
      )}
    </div>
  );
}