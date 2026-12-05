import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";

const servicesPath = "/admin/ydelser";

export default function DeleteService() {
  const { serviceId } = useParams();
  const token = facade.getToken();

  if (!token) return <Navigate to="/login" replace />;

  if (!facade.getUserRoles().includes("ADMIN")) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return (
    <DeleteConfirmation key={serviceId} serviceId={serviceId} token={token} />
  );
}

function DeleteConfirmation({ serviceId, token }) {
  const navigate = useNavigate();
  const serviceEndpoint = `/services/${encodeURIComponent(serviceId)}`;

  // URL til lokal test med JSON Server.
  // const serviceUrl = `http://localhost:4000${serviceEndpoint}`;

  const [service, setService] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadService() {
      try {
        // Find ydelsen i den offentlige liste fra Java-backenden.
        const services = await facade.fetchFromServer("/services", {
          includeAuth: false,
          signal,
        });
        const selected = services.find((item) => String(item.id) === serviceId);

        // Alternativ til lokal test med JSON Server.
        // Kommentér Java-kaldet og søgningen ovenfor ud.
        // const response = await fetch(serviceUrl, { signal });
        // if (!response.ok && response.status !== 404) {
        //   throw new Error("Ydelsen kunne ikke hentes.");
        // }
        // const selected = response.ok ? await response.json() : null;

        if (signal.aborted) return;

        if (!selected) {
          setLoadError("Ydelsen blev ikke fundet.");
          return;
        }

        setService(selected);
      } catch {
        if (!signal.aborted) {
          setLoadError("Ydelsen kunne ikke hentes.");
        }
      }
    }

    loadService();
    return () => controller.abort();
  }, [serviceId]);

  async function handleDelete(event) {
    event.preventDefault();
    if (!service || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {
      // Slet ydelsen i Java-backenden med administratorens token.
      await facade.fetchFromServer(serviceEndpoint, {
        method: "DELETE",
        jwt: token,
      });

      // Alternativ til lokal test med JSON Server.
      // Kommentér Java-kaldet ovenfor ud, og brug koden herunder.
      // const response = await fetch(serviceUrl, { method: "DELETE" });
      // if (!response.ok) {
      //   throw new Error("Ydelsen kunne ikke slettes.");
      // }

      navigate(servicesPath, { replace: true });
    } catch {
      setDeleteError("Ydelsen kunne ikke slettes.");
      setDeleting(false);
    }
  }

  return (
    <main className="container py-4">
      <section className="card mx-auto col-md-8 col-lg-6">
        <div className="card-body">
          <h1 className="h3 mb-3">Slet ydelse</h1>

          <ErrorBanner errorMessage={loadError} />
          {service === null && !loadError && (
            <p role="status">Henter ydelse…</p>
          )}

          {service ? (
            <DeleteServiceForm
              serviceName={service.navn}
              deleting={deleting}
              deleteError={deleteError}
              onSubmit={handleDelete}
            />
          ) : (
            <Link className="btn btn-outline-secondary" to={servicesPath}>
              ← Tilbage til ydelser
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}

function DeleteServiceForm({ serviceName, deleting, deleteError, onSubmit }) {
  return (
    <form onSubmit={onSubmit}>
      <p>
        Er du sikker på, at du vil slette <strong>{serviceName}</strong>?
      </p>
      <p>Ydelsen slettes permanent.</p>

      <ErrorBanner errorMessage={deleteError} />

      <div className="d-flex flex-wrap gap-2">
        {!deleting && (
          <Link className="btn btn-outline-secondary" to={servicesPath}>
            Annuller
          </Link>
        )}

        <button type="submit" className="btn btn-danger" disabled={deleting}>
          {deleting ? "Sletter…" : "Slet permanent"}
        </button>
      </div>
    </form>
  );
}