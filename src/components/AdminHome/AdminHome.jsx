import { Link } from 'react-router-dom';
import styles from './AdminHome.module.css';

export default function AdminHome() {
  return (
  <main className={styles.page}>
      <h1>Admin side</h1>

   <nav className={styles.menu} aria-label="Administrationsmenu">
        <Link to="/admin/anmodninger">Anmodninger</Link>
       <Link to="/admin/brugere">Brugere</Link>
<Link to="/admin/ydelser">Ydelser</Link>
      </nav>
    </main>
  );
}