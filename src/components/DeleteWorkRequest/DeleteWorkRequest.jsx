import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import facade from "../../apiFacade";
import ApiError from "../../../errors/ApiError.jsx";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./DeleteWorkRequest.module.css";

const requestsPath = "/admin/anmodninger";

// URL til lokal test med JSON Server.
// const jsonServerUrl = "http://localhost:4000";

export default function DeleteWorkRequest() {
  const { requestId } = useParams();
  const token = facade.getToken();

  if (!token) return <Navigate to="/login" replace />;

  if (!facade.getUserRoles().includes("ADMIN")) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return <DeleteRequest key={requestId} requestId={requestId} token={token} />;
}

function DeleteRequest({ requestId, token }) {
  const navigate = useNavigate();
  const requestEndpoint = `/workrequests/${encodeURIComponent(requestId)}`;

  const [request, setRequest] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    setRequest(null);
    setLoadError("");
    setDeleteError("");

    async function loadRequest() {
      try {
        // Hent anmodningen fra Java-backenden.
        const data = await facade.fetchFromServer(requestEndpoint, {
          signal,
          jwt: token,
        });

        // Alternativ til lokal test med JSON Server.
        // Kommentér Java-kaldet ovenfor ud, og brug koden herunder.
        // const response = await fetch(`${jsonServerUrl}${requestEndpoint}`, {
        //   signal,
        // });
        // if (!response.ok) {
        //   throw new Error("Anmodningen kunne ikke hentes.");
        // }
        // const data = await response.json();

        if (signal.aborted) return;

        if (String(data?.id) !== requestId) {
          setLoadError("Anmodningen kunne ikke hentes.");
          return;
        }

        setRequest(data);
      } catch {
        if (!signal.aborted) {
          setLoadError("Anmodningen kunne ikke hentes.");
        }
      }
    }

    loadRequest();
    return () => controller.abort();
  }, [requestEndpoint, requestId, token]);

  const canDelete = String(request?.id) === requestId && !deleting;

  async function handleDelete() {
    if (!canDelete) return;

    setDeleting(true);
    setDeleteError("");

    try {
      // Slet anmodningen i Java-backenden.
      await facade.fetchFromServer(requestEndpoint, {
        method: "DELETE",
        jwt: token,
      });

      // Alternativ til lokal test med JSON Server.
      // Kommentér Java-kaldet ovenfor ud, og brug koden herunder.
      // const response = await fetch(`${jsonServerUrl}${requestEndpoint}`, {
      //   method: "DELETE",
      // });
      // if (!response.ok) {
      //   throw new Error("Anmodningen kunne ikke slettes.");
      // }

      navigate(requestsPath, { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setDeleteError("Anmodningen har tilbud og kan ikke slettes.");
      } else {
        setDeleteError("Anmodningen kunne ikke slettes.");
      }
    } finally {
      setDeleting(false);
    }
  }
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>Slet anmodning #{requestId}</h1>

        <ErrorBanner errorMessage={loadError} />
        {!request && !loadError && (
          <p role="status">Henter anmodning…</p>
        )}

        {request && (
          <>
            <p>Er du sikker på, at du vil slette denne anmodning?</p>
            <RequestPreview request={request} />
            <p>Anmodningen slettes permanent.</p>
          </>
        )}

        <ErrorBanner errorMessage={deleteError} />

        <div className={styles.actions}>
          {!deleting && (
            <Link className={styles.cancelButton} to={requestsPath}>
              ← Annuller
            </Link>
          )}

          <button
            type="button"
            className={styles.deleteButton}
            onClick={handleDelete}
            disabled={!canDelete}
          >
            {deleting ? "Sletter…" : "Slet permanent"}
          </button>
        </div>
      </section>
    </main>
  );
}

function RequestPreview({ request }) {
  return (
    <div className={styles.requestPreview}>
      <div className={styles.previewHeader}>
        <strong>#{request.id}</strong>
        <span className={styles.status}>{request.status}</span>
      </div>

      <h2 className={styles.description}>
        {request.beskrivelse || "Ingen beskrivelse"}
      </h2>

      <dl className={styles.requestInfo}>
        <dt>Kunde</dt>
        <dd>{request.fornavn} {request.efternavn}</dd>

        <dt>Kundetype</dt>
        <dd>{request.userId == null ? "Gæst" : "Medlem"}</dd>

        <dt>Adresse</dt>
        <dd>{request.adresse || "Ikke angivet"}</dd>
      </dl>
    </div>
  );
}
 