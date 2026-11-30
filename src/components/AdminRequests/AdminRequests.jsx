import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import styles from './AdminRequests.module.css';
import facade from '../../apiFacade';

const apiUrl = 'https://api.dhmalerogbyggeservice.dk/api';
const requestsPath = '/admin/anmodninger';

function getOfferLabel(offers) {
  if (offers.some((offer) => offer.status === 'ACCEPTERET')) {
    return 'Tilbud accepteret';
  }

  if (offers.some((offer) => offer.status === 'AFVENTER')) {
    return 'Afventer svar';
  }

  return offers.length === 0 ? 'Mangler tilbud' : 'Tilbud annulleret';
}

export default function AdminRequests() {
const token = facade.getToken();
  const [requests, setRequests] = useState(null);
  const [offers, setOffers] = useState(null);
  const [error, setError] = useState('');
  const [offersError, setOffersError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function load(path, setData, setLoadError, label) {
      try {
        const response = await fetch(`${apiUrl}/${path}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`${label} kunne ikke hentes (${response.status}).`);
        }

        const data = await response.json();
        if (!controller.signal.aborted) setData(data);
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message);
      }
    }

    load('workrequests', setRequests, setError, 'Anmodningerne');
    load('offers', setOffers, setOffersError, 'Tilbuddene');

    return () => controller.abort();
  }, [token]);

  async function handleDelete(id) {
    if (deletingId !== null) return;
    if (!window.confirm(`Vil du slette anmodning #${id} permanent?`)) return;

    setDeleteError('');
    setDeletingId(id);

    try {
      const response = await fetch(`${apiUrl}/workrequests/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 409) {
        throw new Error('Anmodningen har tilbud og kan ikke slettes.');
      }

      if (!response.ok) {
        throw new Error(`Anmodningen kunne ikke slettes (${response.status}).`);
      }

      setRequests((current) => current.filter((request) => request.id !== id));
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (!token) return <Navigate to="/login" replace />;

  return (
    <main id="anmodninger-top">
      <nav className={styles.pageActions} aria-label="Tilbage til admin">
        <Link className={styles.actionButton} to="/admin">
          ← Tilbage til admin
        </Link>
      </nav>

      <h1>Anmodninger</h1>

      {error && <p role="alert">{error}</p>}
      {offersError && <p role="alert">{offersError}</p>}
      {deleteError && <p role="alert">{deleteError}</p>}
      {requests === null && !error && <p>Henter anmodninger…</p>}
      {requests?.length === 0 && <p>Der er ingen anmodninger endnu.</p>}

      {requests?.length > 0 && (
        <div className={styles.tableArea}>
          <table>
            <thead>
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
                  (offer) => String(offer.workRequestId) === String(request.id)
                );




     let offerLabel = 'Henter tilbud…';
if (offersError) offerLabel = 'Tilbud kunne ikke hentes';
if (requestOffers) offerLabel = getOfferLabel(requestOffers);

return (
  <tr key={request.id}>
    <td>#{request.id}</td>
    <td>{request.services?.join(', ') || 'Ingen ydelse angivet'}</td>
    <td>
      {request.userId == null
        ? 'Gæst'
        : [request.fornavn, request.efternavn].filter(Boolean).join(' ') || '—'}
    </td>



  <td>
    {Array.isArray(request.dato) && request.dato.length === 3
      ? request.dato.slice().reverse().join('.')
      : '—'}
  </td>

  <td>
    <Link
      className={`${styles.actionButton} ${styles.offerStatus}`}
      data-offer-label={offerLabel}
      to={`${requestsPath}/${request.id}/tilbud`}
    >
      {offerLabel}
    </Link>
  </td>

  <td>
    <Link
      className={`${styles.actionButton} ${styles.deleteButton}`}
      to={`${requestsPath}/${request.id}/slet`}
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
      )}

      <nav className={styles.pageActions} aria-label="Sidenavigation">
        <a className={styles.actionButton} href="#anmodninger-top">
          ↑ Til toppen
        </a>
        <Link className={styles.actionButton} to="/admin">
          ← Tilbage til admin
        </Link>
      </nav>
    </main>
  );
}