import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import styles from './AnmodigSlet.module.css';
import facade from '../../apiFacade';

const requestsPath = '/admin/anmodninger';
const apiUrl = 'https://api.dhmalerogbyggeservice.dk/api';

export default function AnmodigSlet() {
  const { requestId } = useParams();
  const navigate = useNavigate();
const token = facade.getToken();
  const requestUrl = `${apiUrl}/workrequests/${encodeURIComponent(requestId)}`;

  const [request, setRequest] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    setRequest(null);
    setLoadError('');
    setDeleteError('');

    async function loadRequest() {
      try {
        const response = await fetch(requestUrl, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Anmodningen kunne ikke hentes (${response.status}).`);
        }

        const data = await response.json();
        if (!controller.signal.aborted) setRequest(data);
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message);
      }
    }

    loadRequest();
    return () => controller.abort();
  }, [requestUrl, token]);

  if (!token) return <Navigate to="/login" replace />;

  const canDelete = request && String(request.id) === requestId && !deleting;

  async function handleDelete() {
    if (!canDelete) return;

    setDeleting(true);
    setDeleteError('');

    try {
      const response = await fetch(requestUrl, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 409) {
        throw new Error('Anmodningen har tilbud og kan ikke slettes.');
      }

      if (!response.ok) {
        throw new Error(`Anmodningen kunne ikke slettes (${response.status}).`);
      }

      navigate(requestsPath, { replace: true });
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className={styles.card}>
      <h1>Slet anmodning #{requestId}</h1>

      {loadError && <p className={styles.error} role="alert">{loadError}</p>}
      {!request && !loadError && <p>Henter anmodning…</p>}

      {request && String(request.id) === requestId && (
        <>
          <p>Er du sikker på, at du vil slette denne anmodning?</p>

      <div className={styles.requestPreview}>
  <div className={styles.previewHeader}>
    <span className={styles.requestNumber}>#{request.id}</span>
    <span className={styles.status} data-status={request.status}>
      {request.status}
    </span>
  </div>

  <h2>{request.beskrivelse || 'Ingen beskrivelse'}</h2>

  <dl className={styles.requestInfo}>
    <div>
      <dt>Kunde</dt>
      <dd>{request.fornavn} {request.efternavn}</dd>
    </div>

    <div>
      <dt>Kundetype</dt>
      <dd>{request.userId == null ? 'Gæst' : 'Medlem'}</dd>
    </div>

    <div>
      <dt>Adresse</dt>
      <dd>{request.adresse || 'Ikke angivet'}</dd>
    </div>
  </dl>
</div>

          <p>Anmodningen slettes permanent.</p>
        </>
      )}

      {deleteError && <p className={styles.error} role="alert">{deleteError}</p>}

      <div className={styles.actions}>
        {!deleting && <Link to={requestsPath}>← Annuller</Link>}

        <button type="button" onClick={handleDelete} disabled={!canDelete}>
          {deleting ? 'Sletter…' : 'Slet permanent'}
        </button>
      </div>
    </main>
  );
}