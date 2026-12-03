import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import facade from "../../apiFacade";
import styles from "./AdminBrugere.module.css";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import ApiError from "../../../errors/ApiError.jsx";

export default function AdminBrugere() {
  const token = facade.getToken();
  const isAdmin = Boolean(token) && facade.getUserRoles().includes("ADMIN");

  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;

    const controller = new AbortController();

    async function loadUsers() {
      try {
        // Hent brugere fra droplet i produktion.
         const data = await facade.fetchData("/users", controller.signal);

        // Hent testbrugere fra lokal JSON Server.
       // const response = await fetch("http://localhost:4000/users", {
       //   signal: controller.signal, });

       // if (!response.ok) {
         // throw new Error(`HTTP ${response.status}`); }

      //  const data = await response.json();

        if (!controller.signal.aborted) {
          setUsers(data);
        }
   } catch (error) {
  if (controller.signal.aborted) return;

  if (error instanceof ApiError && error.status === 403) {
    setError("Du har ikke adgang til at hente brugerne.");
  } else {
    setError("Brugerne kunne ikke hentes.");
  }
}
    }

    loadUsers();
    return () => controller.abort();
  }, [isAdmin]);

  if (!token) return <Navigate to="/login" replace />;

  if (!isAdmin) {
    return <p role="alert">Du har ikke adgang til denne side.</p>;
  }

  return (
    <section className={styles.page}>
      <Link className={styles.backLink} to="/admin">
        ← Tilbage til admin
      </Link>

      <h1>Brugere</h1>

<ErrorBanner errorMessage={error} />
      {users === null && !error && <p>Henter brugere…</p>}
      {users?.length === 0 && <p>Der er ingen brugere endnu.</p>}

      {users?.length > 0 && (
        <div className={styles.tableArea}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Navn</th>
                <th scope="col">E-mail</th>
                <th scope="col">Telefon</th>
                <th scope="col">Handling</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const userPath = `/admin/brugere/${encodeURIComponent(user.id)}`;

                return (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.navn || "—"}</td>
                    <td>{user.email || "—"}</td>
                    <td>{user.telefon || "—"}</td>
                    <td>
                      <div className={styles.actions}>
                        <Link className={styles.editButton} to={`${userPath}/rediger`}>
                          Rediger
                        </Link>
                        <Link className={styles.deleteButton} to={`${userPath}/slet`}>
                          Slet
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}