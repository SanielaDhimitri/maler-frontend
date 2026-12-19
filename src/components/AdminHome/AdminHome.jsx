import { Link } from "react-router-dom";
import styles from "./AdminHome.module.css";

const menuItems = [
  { to: "/admin/anmodninger", label: "Anmodninger" },
  { to: "/admin/brugere", label: "Brugere" },
  { to: "/admin/ydelser", label: "Ydelser" },
];

export default function AdminHome() {
  return (
    <main className="container py-4">
      <header className="mb-4">
        <h1>Administration</h1>
      </header>

      <AdminMenu items={menuItems} />
    </main>
  );
}

function AdminMenu({ items }) {
  return (
    <nav className={styles.menu} aria-label="Administrationsmenu">
      {items.map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          className={`btn btn-outline-success ${styles.menuButton}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
