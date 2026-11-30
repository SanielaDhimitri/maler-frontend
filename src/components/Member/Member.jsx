import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import styles from './Member.module.css';
import facade from '../../apiFacade';

const priceFormat = new Intl.NumberFormat('da-DK', {
  useGrouping: true,
  maximumFractionDigits: 2,
});

export default function Member() {
// Henter token via apiFacade
const token = facade.getToken();

  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState('');
  const [requests, setRequests] = useState(null);
  const [requestsError, setRequestsError] = useState('');

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    // Henter profilen og anmodningerne uafhængigt af hinanden
    async function loadData(path, setData, setError, errorMessage) {
      try {
        // Henter data via apiFacade med JWT-token
        const data = await facade.fetchData(path, controller.signal);

        if (!controller.signal.aborted) {
          setData(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message || errorMessage);
        }
      }
    }

    loadData('/users/me', setProfile, setProfileError, 'Profilen kunne ikke hentes');
    loadData(
      '/workrequests/me',
      setRequests,
      setRequestsError,
      'Anmodningerne kunne ikke hentes'
    );

    return () => controller.abort();
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;

  return (
   <main className={styles.member}>
      <h1>Min side</h1>

      <section>
        <h2>Mine oplysninger</h2>
        {profileError && <p role="alert">{profileError}</p>}
        {!profile && !profileError && <p>Henter oplysninger…</p>}

        {profile && (
          <>
            <p>Navn: {profile.navn}</p>
            <p>E-mail: {profile.email}</p>
            <p>Telefon: {profile.telefon || '—'}</p>
            <p>Adresse: {profile.adresse || '—'}</p>
    {/* Åbner en ny side til redigering af brugerens oplysninger */}
<Link
  to="/medlem/rediger"
  className={styles.editButton}
>
  Ændre oplysninger
</Link>
          </>
        )}
        <div className={styles.requestAction}>
  <Link className={styles.requestButton} to="/medlem/anmodning/ny">
    Få et tilbud som medlem
  </Link>
</div>
      </section>

      <section>
  
        {requestsError && <p role="alert">{requestsError}</p>}
        {requests === null && !requestsError && <p>Henter anmodninger…</p>}
        {requests?.length === 0 && <p>Du har endnu ingen anmodninger.</p>}

        {requests?.length > 0 && (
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
  <strong>{request.services?.join(', ') || 'Ingen ydelse angivet'}</strong>
</td>
               <td>
  {request.dato
    ? new Date(request.dato).toLocaleDateString('da-DK')
    : '—'}
</td>
             <td>
  {offers.length === 0 && <span>Intet tilbud endnu</span>}

  {offers.map((offer) => (
    <Link
      key={offer.id}
      className={styles.offerButton}
      to={`/medlem/tilbud/${offer.id}`}
      state={{ offer }}
    >
      {offer.pris == null
        ? 'Se tilbud'
        : `Se tilbud · ${priceFormat.format(offer.pris)} kr.`}
      {' · '}
      <span className={styles.status} data-status={offer.status}>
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
        )}
      </section>
    </main>
  );
}