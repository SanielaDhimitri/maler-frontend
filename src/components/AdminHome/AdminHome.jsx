import { Link } from "react-router-dom";
import styles from "./AdminHome.module.css";

export default function AdminHome() {
  return (
    <main className={styles.page}>
     <header className={styles.hero}>
  <h1>Administration</h1>
</header>

      <nav className={styles.menu} aria-label="Administrationsmenu">
        <Link to="/admin/anmodninger">Anmodninger</Link>
        <Link to="/admin/brugere">Brugere</Link>
        <Link to="/admin/ydelser">Ydelser</Link>
      </nav>
    </main>
  );
}