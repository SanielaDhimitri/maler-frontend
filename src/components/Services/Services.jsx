import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchFromServer } from '../../apiFacade';
import styles from './Services.module.css';
import { useNavigate } from "react-router-dom";

export default function Services() {
  const [services, setServices] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  useEffect(() => {
    const controller = new AbortController();

    async function loadServices() {
      try {
        const data = await fetchFromServer('/services', {
          includeAuth: false,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setServices(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('Ydelserne kunne ikke hentes.');
        }
      }
    }

    loadServices();
    return () => controller.abort();
  }, []);

  return (
      <section className={styles.section}>
          <div className={styles.offerContainer}>
            <button
              type="button"
              className={styles.offerButton}
              onClick={() => navigate("/tilbud")}
            >
              Få et tilbud →
            </button>
          </div>
  
      <Link className={styles.backLink} to="/">
        ← Tilbage til forsiden
      </Link>

      <h1>Vores ydelser</h1>

      {error && <p role="alert">{error}</p>}
      {!error && services === null && <p>Henter ydelser…</p>}
      {services?.length === 0 && <p>Der er ingen ydelser endnu.</p>}

      {services?.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Ydelse</th>
              <th scope="col">Beskrivelse</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id}>
                <td>{service.navn}</td>
                <td>{service.beskrivelse}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}