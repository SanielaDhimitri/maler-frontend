import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import facade, { fetchFromServer } from '../../apiFacade';
import styles from './SletYdelse.module.css';

const servicesPath = '/admin/ydelser';

export default function SletYdelse() {
  const { serviceId } = useParams();
  const token = facade.getToken();

  if (!token) return <Navigate to="/login" replace />;

  if (!facade.getUserRoles().includes('ADMIN')) {
    return <p role="alert">Du har ikke adgang til denne side.</p>;
  }

  return <DeleteConfirmation key={serviceId} serviceId={serviceId} />;
}

function DeleteConfirmation({ serviceId }) {
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadService() {
      try {
        const services = await fetchFromServer('/services', {
          includeAuth: false,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const selected = services.find((item) => String(item.id) === serviceId);

        if (selected) {
          setService(selected);
        } else {
          setLoadError('Ydelsen blev ikke fundet.');
        }
      } catch {
        if (!controller.signal.aborted) {
          setLoadError('Ydelsen kunne ikke hentes.');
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
    setDeleteError('');

    try {
      await fetchFromServer(`/services/${encodeURIComponent(service.id)}`, {
        method: 'DELETE',
      });

      navigate(servicesPath, { replace: true });
    } catch (error) {
      setDeleteError(error.message || 'Ydelsen kunne ikke slettes.');
      setDeleting(false);
    }
  }

  return (
    <section className={styles.card}>
      <h1>Slet ydelse</h1>

      {!service && !loadError && <p role="status">Henter ydelse…</p>}
      {loadError && <p className={styles.error} role="alert">{loadError}</p>}

      {service ? (
        <form onSubmit={handleDelete}>
          <p>
            Er du sikker på, at du vil slette <strong>{service.navn}</strong>?
          </p>
          <p>Ydelsen slettes permanent.</p>

          {deleteError && (
            <p className={styles.error} role="alert">{deleteError}</p>
          )}

          <div className={styles.actions}>
            {!deleting && (
              <Link className={styles.cancelButton} to={servicesPath}>
                Annuller
              </Link>
            )}

            <button
              type="submit"
              className={styles.deleteButton}
              disabled={deleting}
            >
              {deleting ? 'Sletter…' : 'Slet permanent'}
            </button>
          </div>
        </form>
      ) : (
        <Link className={styles.cancelButton} to={servicesPath}>
          ← Tilbage til ydelser
        </Link>
      )}
    </section>
  );
}