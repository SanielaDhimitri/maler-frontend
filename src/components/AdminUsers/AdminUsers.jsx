import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import ApiError from "../../../errors/ApiError.jsx";
import styles from "./AdminUsers.module.css";

export default function AdminUsers() {
  const token = facade.getToken();
  const isAdmin = Boolean(token) && facade.getUserRoles().includes("ADMIN");

  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function loadUsers() {
      try {
        // Hent brugere fra Java-backenden.
        const data = await facade.fetchData("/users", signal);

        // Alternativ til lokal test med JSON Server.
        // Kommentér kaldet ovenfor ud, og brug koden herunder.
        // const response = await fetch("http://localhost:4000/users", { signal });
        // if (!response.ok) {
        //   throw new Error(`HTTP ${response.status}`);
        // }
        // const data = await response.json();

        if (!signal.aborted) {
          setUsers(data);
        }
      } catch (loadError) {
        if (signal.aborted) return;

        if (loadError instanceof ApiError && loadError.status === 403) {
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
    <main className={styles.page}>
      <Link className={styles.button} to="/admin">
        ← Tilbage til admin
      </Link>

      <h1 className={styles.title}>Brugere</h1>

      <ErrorBanner errorMessage={error} />
      {users === null && !error && <p role="status">Henter brugere…</p>}
      {users?.length === 0 && <p>Der er ingen brugere endnu.</p>}

      {users?.length > 0 && <UsersTable users={users} />}
    </main>
  );
}

function UsersTable({ users }) {
  //Serch efter navn, userstate
    const [query, setQuery] = useState("");
  const [sortDirection, setSortDirection] = useState("descending");

  const search = query.trim().toLocaleLowerCase("da-DK");

  const visibleUsers = users
  //Higher-order function
    .filter((user) =>
      (user.navn ?? "").toLocaleLowerCase("da-DK").includes(search),
    )
    //Higher-order function
    .sort((a, b) =>
      sortDirection === "ascending" ? a.id - b.id : b.id - a.id,
    );
  return (
    <div className={styles.tableWrapper}>
            <label className="d-block mb-3">
        Søg efter navn
        <input
          type="search"
          className="form-control mt-1"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <table className={styles.table}>
        <thead>
          <tr>
                       <th scope="col" aria-sort={sortDirection}>
              <div className="d-flex align-items-center gap-1">
                ID
                <button
                  type="button"
                  className={styles.button}
                  aria-label="Sortér fra højeste til laveste ID"
                  aria-pressed={sortDirection === "descending"}
                  onClick={() => setSortDirection("descending")}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={styles.button}
                  aria-label="Sortér fra laveste til højeste ID"
                  aria-pressed={sortDirection === "ascending"}
                  onClick={() => setSortDirection("ascending")}
                >
                  ↑
                </button>
              </div>
            </th>
            <th scope="col">Navn</th>
            <th scope="col">E-mail</th>
            <th scope="col">Telefon</th>
            <th scope="col">Handling</th>
          </tr>
        </thead>

        <tbody>
                 {visibleUsers.length === 0 && (
            <tr>
              <td colSpan={5}>Ingen brugere fundet.</td>
            </tr>
          )}
             {/* Higher-order function */}
          {visibleUsers.map((user) => {
            const userPath = `/admin/brugere/${encodeURIComponent(user.id)}`;

            return (
              <tr key={user.id}>
                <th scope="row">{user.id}</th>
                <td>{user.navn || "—"}</td>
                <td>{user.email || "—"}</td>
                <td>{user.telefon || "—"}</td>
                <td>
                  <div className={styles.actions}>
                    <Link className={styles.button} to={`${userPath}/rediger`}>
                      Rediger
                    </Link>
                    <Link
                      className={`${styles.button} ${styles.danger}`}
                      to={`${userPath}/slet`}
                    >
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
  );
}
