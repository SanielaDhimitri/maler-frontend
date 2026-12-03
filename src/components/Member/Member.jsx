import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./Member.module.css";

const priceFormat = new Intl.NumberFormat("da-DK", {
  useGrouping: true,
  maximumFractionDigits: 2,
});

const dateFormat = new Intl.DateTimeFormat("da-DK");

function formatRequestDate(value) {
  if (!value) return "—";

  if (Array.isArray(value)) {
    if (value.length !== 3) return "—";

    const [year, month, day] = value;
    return `${day}.${month}.${year}`;
  }

  if (typeof value !== "string") return "—";

  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return `${Number(day)}.${Number(month)}.${year}`;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

export default function Member() {
  const token = facade.getToken();

  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState("");
  const [requests, setRequests] = useState(null);
  const [requestsError, setRequestsError] = useState("");

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    const { signal } = controller;

    // Hent profilen og anmodningerne uafhængigt af hinanden.
    async function loadData(path, setData, setError, errorMessage) {
      setData(null);
      setError("");

      try {
        const data = await facade.fetchFromServer(path, { signal, jwt: token });

        if (!signal.aborted) {
          setData(data);
        }
      } catch {
        if (!signal.aborted) {
          setError(errorMessage);
        }
      }
    }

    // Java-backenden bruger JWT til at finde det indloggede medlem.
    loadData(
      "/users/me",
      setProfile,
      setProfileError,
      "Profilen kunne ikke hentes.",
    );
    loadData(
      "/workrequests/me",
      setRequests,
      setRequestsError,
      "Anmodningerne kunne ikke hentes.",
    );

    return () => controller.abort();
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;

  return (
    <main className={styles.member}>
      <h1>Min side</h1>

      <section>
        <h2>Mine oplysninger</h2>

        <ErrorBanner errorMessage={profileError} />
        {profile === null && !profileError && (
          <p role="status">Henter oplysninger…</p>
        )}

        {profile && (
          <>
            <p>Navn: {profile.navn}</p>
            <p>E-mail: {profile.email}</p>
            <p>Telefon: {profile.telefon || "—"}</p>
            <p>Adresse: {profile.adresse || "—"}</p>
          </>
        )}

        <div className={styles.requestAction}>
          <Link className={styles.requestButton} to="/medlem/anmodning/ny">
            Få et tilbud som medlem
          </Link>
        </div>
      </section>

      <section>
        <h2>Mine anmodninger</h2>

        <ErrorBanner errorMessage={requestsError} />
        {requests === null && !requestsError && (
          <p role="status">Henter anmodninger…</p>
        )}
        {requests?.length === 0 && <p>Du har endnu ingen anmodninger.</p>}

        {requests?.length > 0 && (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th scope="col">Ydelse</th>
                  <th scope="col">Dato</th>
                  <th scope="col">Tilbud</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => {
                  const offers = request.offers ?? [];

                  return (
                    <tr key={request.id}>
                      <td>
                        <strong>
                          {request.services?.join(", ") ||
                            "Ingen ydelse angivet"}
                        </strong>
                      </td>

                      <td>{formatRequestDate(request.dato)}</td>

                      <td>
                        {offers.length === 0 && <span>Intet tilbud endnu</span>}

                        {offers.map((offer) => (
                          <Link
                            key={offer.id}
                            className={styles.offerButton}
                            to={`/medlem/tilbud/${encodeURIComponent(offer.id)}`}
                            state={{ offer }}
                          >
                            {offer.pris == null
                              ? "Se tilbud"
                              : `Se tilbud · ${priceFormat.format(offer.pris)} kr.`}
                            {" · "}
                            <span
                              className={styles.status}
                              data-status={offer.status}
                            >
                              {offer.status}
                            </span>
                          </Link>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}