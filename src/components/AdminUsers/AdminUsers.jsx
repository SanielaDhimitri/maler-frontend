import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import ApiError from "../../../errors/ApiError.jsx";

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
    <main className="container py-4">
      <Link className="btn btn-outline-secondary mb-3" to="/admin">
        ← Tilbage til admin
      </Link>

      <h1 className="mb-4">Brugere</h1>

      <ErrorBanner errorMessage={error} />
      {users === null && !error && <p role="status">Henter brugere…</p>}
      {users?.length === 0 && <p>Der er ingen brugere endnu.</p>}

      {users?.length > 0 && <UsersTable users={users} />}
    </main>
  );
}

function UsersTable({ users }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle">
        <thead className="table-light">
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
                <th scope="row">{user.id}</th>
                <td>{user.navn || "—"}</td>
                <td>{user.email || "—"}</td>
                <td>{user.telefon || "—"}</td>
                <td>
                  <div className="d-flex flex-wrap gap-2">
                    <Link
                      className="btn btn-sm btn-outline-secondary"
                      to={`${userPath}/rediger`}
                    >
                      Rediger
                    </Link>
                    <Link
                      className="btn btn-sm btn-outline-danger"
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