
import { useEffect, useState } from 'react';
import styles from './Navbar.module.css';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import facade from '../../apiFacade';

export default function Navbar({ loggedIn, onLogout }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Finder brugerens rolle
  const roles = loggedIn ? facade.getUserRoles() : [];

  const [fullName, setFullName] = useState('');

  // Henter brugerens fulde navn fra backend
  useEffect(() => {
    if (!loggedIn || roles.includes('ADMIN')) {
      return;
    }

    const controller = new AbortController();

    async function loadProfile() {
      try {
        const user = await facade.fetchData('/users/me', controller.signal);

        if (!controller.signal.aborted) {
          setFullName(user.navn || '');
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Kunne ikke hente brugerens navn:', error);
        }
      }
    }

    loadProfile();

    return () => controller.abort();
  }, [loggedIn]);

  // Vælger brugerens side
  const accountPath = roles.includes('ADMIN') ? '/admin' : '/medlem';

  // Logger brugeren ud
function clearLogin() {
  onLogout();
  setFullName('');
}

function handleLogout() {
  clearLogin();

  const channel = new BroadcastChannel('maler-auth');
  channel.postMessage('logout');
  channel.close();

  navigate('/', { replace: true });
}
  // Her fortsætter din eksisterende return (...)
  return (
    <nav className={styles.navbar}>
      <strong>Maler & Håndværk</strong>
<Link
  to="/"
  className={styles.ydelserButton}
  onClick={loggedIn ? clearLogin : undefined}
>
  Forside
</Link>

<Link
  to="/ydelser"
  className={styles.ydelserButton}
  onClick={loggedIn ? clearLogin : undefined}
>
  Ydelser
</Link>

      <div className={styles.account}> <a href="tel:+4527822320">27 82 23 20</a>
   

{loggedIn ? (
  <>
<button
  type="button"
  className={styles.ydelserButton}
  onClick={() => navigate(accountPath)}
>
  {roles.includes('ADMIN') ? 'Admin' : fullName || 'Min profil'}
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
  onClick={() => navigate('/login')}
>
  Log ind
</button>

<button
  type="button"
  className={styles.ydelserButton}
  onClick={() => navigate('/opret-konto')}
>
  Opret konto
</button>
  </>
)}

      </div>
    </nav>
  );
}