import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";

const priceFormat = new Intl.NumberFormat("da-DK", {
  useGrouping: true,
  maximumFractionDigits: 2,
});

const dateFormat = new Intl.DateTimeFormat("da-DK");

const offerStatusClasses = {
  AFVENTER: "text-bg-warning",
  ACCEPTERET: "text-bg-success",
  ANNULLERET: "text-bg-secondary",
};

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
    <main className="container py-4">
      <h1 className="mb-4">Min side</h1>

      <MemberProfile profile={profile} error={profileError} />
      <MemberRequests requests={requests} error={requestsError} />
    </main>
  );
}

function MemberProfile({ profile, error }) {
  return (
    <section className="border rounded p-3 mb-4">
      <h2 className="h4 mb-3">Mine oplysninger</h2>

      <ErrorBanner errorMessage={error} />
      {profile === null && !error && (
        <p role="status">Henter oplysninger…</p>
      )}

      {profile && (
        <dl className="row mb-3">
          <dt className="col-sm-3">Navn</dt>
          <dd className="col-sm-9">{profile.navn}</dd>

          <dt className="col-sm-3">E-mail</dt>
          <dd className="col-sm-9 text-break">{profile.email}</dd>

          <dt className="col-sm-3">Telefon</dt>
          <dd className="col-sm-9">{profile.telefon || "—"}</dd>

          <dt className="col-sm-3">Adresse</dt>
          <dd className="col-sm-9">{profile.adresse || "—"}</dd>
        </dl>
      )}

      <Link className="btn btn-success" to="/medlem/anmodning/ny">
        Få et tilbud som medlem
      </Link>
    </section>
  );
}

function MemberRequests({ requests, error }) {
  return (
    <section className="border rounded p-3">
      <h2 className="h4 mb-3">Mine anmodninger</h2>

      <ErrorBanner errorMessage={error} />
      {requests === null && !error && (
        <p role="status">Henter anmodninger…</p>
      )}
      {requests?.length === 0 && <p>Du har endnu ingen anmodninger.</p>}

      {requests?.length > 0 && (
        <div className="table-responsive">
          <table className="table table-striped align-middle mb-0">
            <thead className="table-light">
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
                    <th scope="row">
                      {request.services?.join(", ") || "Ingen ydelse angivet"}
                    </th>
                    <td className="text-nowrap">
                      {formatRequestDate(request.dato)}
                    </td>
                    <td>
                      {offers.length === 0 ? (
                        <span>Intet tilbud endnu</span>
                      ) : (
                        <div className="d-flex flex-wrap gap-2">
                          {offers.map((offer) => {
                            const statusClass =
                              offerStatusClasses[offer.status] ??
                              "text-bg-secondary";

                            return (
                              <Link
                                key={offer.id}
                                className="btn btn-sm btn-outline-success d-inline-flex flex-wrap align-items-center gap-2"
                                to={`/medlem/tilbud/${encodeURIComponent(offer.id)}`}
                                state={{ offer }}
                              >
                                <span>
                                  {offer.pris == null
                                    ? "Se tilbud"
                                    : `Se tilbud · ${priceFormat.format(offer.pris)} kr.`}
                                </span>
                                <span className={`badge ${statusClass}`}>
                                  {offer.status}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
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