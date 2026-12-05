import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";

const requestsPath = "/admin/anmodninger";

// URL til lokal test med JSON Server.
// const jsonServerUrl = "http://localhost:4000";

const offerButtonClasses = {
  "Tilbud accepteret": "btn-success",
  "Afventer svar": "btn-outline-primary",
  "Mangler tilbud": "btn-outline-warning text-dark",
  "Tilbud annulleret": "btn-outline-secondary",
  "Tilbud kunne ikke hentes": "btn-outline-danger",
};

function getOfferLabel(offers) {
  if (offers.some((offer) => offer.status === "ACCEPTERET")) {
    return "Tilbud accepteret";
  }

  if (offers.some((offer) => offer.status === "AFVENTER")) {
    return "Afventer svar";
  }

  return offers.length === 0 ? "Mangler tilbud" : "Tilbud annulleret";
}

export default function AdminRequests() {
  const token = facade.getToken();
  const isAdmin = Boolean(token) && facade.getUserRoles().includes("ADMIN");

  const [requests, setRequests] = useState(null);
  const [offers, setOffers] = useState(null);
  const [requestsError, setRequestsError] = useState("");
  const [offersError, setOffersError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function load(path, setData, setLoadError, errorMessage) {
      setData(null);
      setLoadError("");

      try {
        // Hent anmodninger eller tilbud fra Java-backenden.
        const data = await facade.fetchFromServer(path, { signal, jwt: token });

        // Alternativ til lokal test med JSON Server.
        // Kommentér kaldet ovenfor ud, og brug koden herunder.
        // const response = await fetch(`${jsonServerUrl}${path}`, { signal });
        // if (!response.ok) {
        //   throw new Error(errorMessage);
        // }
        // const data = await response.json();

        if (!signal.aborted) {
          setData(data);
        }
      } catch {
        if (!signal.aborted) {
          setLoadError(errorMessage);
        }
      }
    }

    load(
      "/workrequests",
      setRequests,
      setRequestsError,
      "Anmodningerne kunne ikke hentes.",
    );
    load("/offers", setOffers, setOffersError, "Tilbuddene kunne ikke hentes.");

    return () => controller.abort();
  }, [isAdmin, token]);

  if (!token) return <Navigate to="/login" replace />;

  if (!isAdmin) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return (
    <main id="anmodninger-top" className="container py-4">
      <nav className="mb-3" aria-label="Tilbage til admin">
        <Link className="btn btn-outline-secondary" to="/admin">
          ← Tilbage til admin
        </Link>
      </nav>

      <h1 className="mb-4">Anmodninger</h1>

      <ErrorBanner errorMessage={requestsError} />
      <ErrorBanner errorMessage={offersError} />

      {requests === null && !requestsError && (
        <p role="status">Henter anmodninger…</p>
      )}
      {requests?.length === 0 && <p>Der er ingen anmodninger endnu.</p>}

      {requests?.length > 0 && (
        <RequestsTable
          requests={requests}
          offers={offers}
          offersError={offersError}
        />
      )}

      <nav className="d-flex flex-wrap gap-2 mt-4" aria-label="Sidenavigation">
        <a className="btn btn-outline-secondary" href="#anmodninger-top">
          ↑ Til toppen
        </a>
        <Link className="btn btn-outline-secondary" to="/admin">
          ← Tilbage til admin
        </Link>
      </nav>
    </main>
  );
}

function RequestsTable({ requests, offers, offersError }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            <th scope="col">Nr.</th>
            <th scope="col">Ydelse</th>
            <th scope="col">Kunde</th>
            <th scope="col">Dato</th>
            <th scope="col">Tilbud</th>
            <th scope="col">Handling</th>
          </tr>
        </thead>

        <tbody>
          {requests.map((request) => {
            const requestOffers = offers?.filter(
              (offer) => String(offer.workRequestId) === String(request.id),
            );

            let offerLabel = "Henter tilbud…";
            if (offersError) offerLabel = "Tilbud kunne ikke hentes";
            if (requestOffers) offerLabel = getOfferLabel(requestOffers);

            const offerButtonClass =
              offerButtonClasses[offerLabel] ?? "btn-outline-secondary";
            const requestPath =
              `${requestsPath}/${encodeURIComponent(request.id)}`;

            return (
              <tr key={request.id}>
                <th scope="row">#{request.id}</th>
                <td>
                  {request.services?.join(", ") || "Ingen ydelse angivet"}
                </td>
                <td>
                  {request.userId == null
                    ? "Gæst"
                    : [request.fornavn, request.efternavn]
                        .filter(Boolean)
                        .join(" ") || "—"}
                </td>
                <td className="text-nowrap">
                  {Array.isArray(request.dato) && request.dato.length === 3
                    ? request.dato.slice().reverse().join(".")
                    : "—"}
                </td>
                <td>
                  <Link
                    className={`btn btn-sm ${offerButtonClass}`}
                    to={`${requestPath}/tilbud`}
                  >
                    {offerLabel}
                  </Link>
                </td>
                <td>
                  <Link
                    className="btn btn-sm btn-outline-danger text-nowrap"
                    to={`${requestPath}/slet`}
                    aria-label={`Slet anmodning #${request.id}`}
                  >
                    🗑 Slet
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}