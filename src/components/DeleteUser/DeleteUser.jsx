import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";

const usersPath = "/admin/brugere";

export default function DeleteUser() {
  const { userId } = useParams();
  const token = facade.getToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!facade.getUserRoles().includes("ADMIN")) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return <DeleteConfirmation key={userId} userId={userId} token={token} />;
}

function DeleteConfirmation({ userId, token }) {
  const navigate = useNavigate();
  const endpoint = `/users/${encodeURIComponent(userId)}`;

  // URL til lokal test med JSON Server.
  // const userUrl = `http://localhost:4000${endpoint}`;

  const [user, setUser] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    setUser(null);
    setLoadError("");
    setDeleteError("");

    async function loadUser() {
      try {
        // Hent brugeren fra Java-backenden.
        const data = await facade.fetchFromServer(endpoint, {
          signal,
          jwt: token,
        });

        // Alternativ til lokal test med JSON Server.
        // Kommentér Java-kaldet ovenfor ud, og brug koden herunder.
        // const response = await fetch(userUrl, { signal });
        // if (!response.ok) {
        //   throw new Error("Brugeren kunne ikke hentes.");
        // }
        // const data = await response.json();

        if (signal.aborted) return;

        if (!data || String(data.id) !== userId) {
          setLoadError("Brugeren kunne ikke hentes.");
          return;
        }

        setUser(data);
      } catch {
        if (!signal.aborted) {
          setLoadError("Brugeren kunne ikke hentes.");
        }
      }
    }

    loadUser();
    return () => controller.abort();
  }, [endpoint, token, userId]);

  async function handleDelete(event) {
    event.preventDefault();
    if (!user || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {
      // Slet brugeren i Java-backenden.
      await facade.fetchFromServer(endpoint, {
        method: "DELETE",
        jwt: token,
      });

      // Alternativ til lokal test med JSON Server.
      // Kommentér Java-kaldet ovenfor ud, og brug koden herunder.
      // const response = await fetch(userUrl, { method: "DELETE" });
      // if (!response.ok) {
      //   throw new Error("Brugeren kunne ikke slettes.");
      // }

      navigate(usersPath, { replace: true });
    } catch {
      setDeleteError("Brugeren kunne ikke slettes.");
      setDeleting(false);
    }
  }

  return (
    <main className="container py-4">
      <section className="card mx-auto col-md-8 col-lg-6">
        <div className="card-body">
          <h1 className="h3 mb-3">Slet bruger</h1>

          <ErrorBanner errorMessage={loadError} />
          {user === null && !loadError && (
            <p role="status">Henter bruger…</p>
          )}

          {user && (
            <DeleteUserForm
              userLabel={user.navn || user.email}
              deleting={deleting}
              deleteError={deleteError}
              onSubmit={handleDelete}
            />
          )}

          {!deleting && (
            <Link
              className="btn btn-outline-secondary"
              to={usersPath}
            >
              ← Tilbage til brugere
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}

function DeleteUserForm({ userLabel, deleting, deleteError, onSubmit }) {
  return (
    <form className="mb-3" onSubmit={onSubmit}>
      <p>
        Vil du slette <strong>{userLabel}</strong> permanent?
      </p>

      <ErrorBanner errorMessage={deleteError} />

      <button type="submit" className="btn btn-danger" disabled={deleting}>
        {deleting ? "Sletter…" : "Slet permanent"}
      </button>
    </form>
  );
}