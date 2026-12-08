import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./AdminRequests.module.css";

const requestsPath = "/admin/anmodninger";

// URL til lokal test med JSON Server.
// const jsonServerUrl = "http://localhost:4000";

const offerButtonClasses = {
  "Tilbud accepteret": styles.accepted,
  "Afventer svar": styles.pending,
  "Mangler tilbud": styles.missing,
  "Tilbud annulleret": styles.neutral,
  "Tilbud kunne ikke hentes": styles.danger,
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
    <main id="anmodninger-top" className={styles.page}>
      <nav className={styles.navigation} aria-label="Tilbage til admin">
        <Link className={styles.button} to="/admin">
          ← Tilbage til admin
        </Link>
      </nav>

      <h1 className={styles.title}>Anmodninger</h1>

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

      <nav className={styles.navigation} aria-label="Sidenavigation">
        <a className={styles.button} href="#anmodninger-top">
          ↑ Til toppen
        </a>
        <Link className={styles.button} to="/admin">
          ← Tilbage til admin
        </Link>
      </nav>
    </main>
  );
}

function RequestsTable({ requests, offers, offersError }) {
    const [query, setQuery] = useState("");
  const [sortDirection, setSortDirection] = useState("descending");

  const search = query.trim().toLocaleLowerCase("da-DK");

  const visibleRequests = requests
    .filter((request) => {
      const name = [request.fornavn, request.efternavn]
        .filter(Boolean)
        .join(" ");

      const customer = request.userId == null ? `Gæst ${name}` : name;
      return customer.toLocaleLowerCase("da-DK").includes(search);
    })
    .sort((a, b) =>
      sortDirection === "ascending" ? a.id - b.id : b.id - a.id,
    );
  return (
    <div className={styles.tableWrapper}>
            <label className="d-block mb-3">
        Søg efter kundenavn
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
                Nr.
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
            <th scope="col">Ydelse</th>
            <th scope="col">Kunde</th>
            <th scope="col">Dato</th>
            <th scope="col">Tilbud</th>
            <th scope="col">Handling</th>
          </tr>
        </thead>

        <tbody>
          {visibleRequests.length === 0 && (
            <tr>
              <td colSpan={6}>Ingen resultater.</td>
            </tr>
          )}

          {visibleRequests.map((request) => {
            const requestOffers = offers?.filter(
              (offer) => String(offer.workRequestId) === String(request.id),
            );

            let offerLabel = "Henter tilbud…";
            if (offersError) offerLabel = "Tilbud kunne ikke hentes";
            if (requestOffers) offerLabel = getOfferLabel(requestOffers);

            const offerButtonClass =
              offerButtonClasses[offerLabel] ?? styles.neutral;
            const requestPath = `${requestsPath}/${encodeURIComponent(request.id)}`;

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
                <td className={styles.date}>
                  {Array.isArray(request.dato) && request.dato.length === 3
                    ? request.dato.slice().reverse().join(".")
                    : "—"}
                </td>
                <td>
                  <Link
                    className={`${styles.button} ${offerButtonClass}`}
                    to={`${requestPath}/tilbud`}
                  >
                    {offerLabel}
                  </Link>
                </td>
                <td>
                  <Link
                    className={`${styles.button} ${styles.danger}`}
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
