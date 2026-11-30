import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import facade, { fetchFromServer } from '../../apiFacade';
import styles from './SletUser.module.css';

const usersPath = '/admin/brugere';

export default function SletUser() {
  const { userId } = useParams();

  if (!facade.getToken()) {
    return <Navigate to="/login" replace />;
  }

  if (!facade.getUserRoles().includes('ADMIN')) {
    return <p role="alert">Du har ikke adgang til denne side.</p>;
  }

  return <DeleteConfirmation key={userId} userId={userId} />;
}

function DeleteConfirmation({ userId }) {
  const navigate = useNavigate();
  const endpoint = `/users/${encodeURIComponent(userId)}`;
  const [user, setUser] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const data = await fetchFromServer(endpoint, {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) setUser(data);
      } catch {
        if (!controller.signal.aborted) {
          setLoadError('Brugeren kunne ikke hentes.');
        }
      }
    }

    loadUser();
    return () => controller.abort();
  }, [endpoint]);

  async function handleDelete(event) {
    event.preventDefault();
    if (!user || deleting) return;

    setDeleting(true);
    setDeleteError('');

    try {
      await fetchFromServer(endpoint, { method: 'DELETE' });
      navigate(usersPath, { replace: true });
    } catch (error) {
      setDeleteError(error.message || 'Brugeren kunne ikke slettes.');
      setDeleting(false);
    }
  }

  return (
    <section className={styles.card}>
      <h1>Slet bruger</h1>

      {!user && !loadError && <p role="status">Henter bruger…</p>}
      {loadError && <p className={styles.error} role="alert">{loadError}</p>}

      {user && (
        <form onSubmit={handleDelete}>
          <p>
            Vil du slette <strong>{user.navn || user.email}</strong> permanent?
          </p>

          {deleteError && (
            <p className={styles.error} role="alert">{deleteError}</p>
          )}

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.deleteButton}
              disabled={deleting}
            >
              {deleting ? 'Sletter…' : 'Slet permanent'}
            </button>
          </div>
        </form>
      )}

      {!deleting && (
        <Link className={styles.cancelButton} to={usersPath}>
          ← Tilbage til brugere
        </Link>
      )}
    </section>
  );
}