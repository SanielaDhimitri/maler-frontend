import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchFromServer } from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./Services.module.css";

export default function Services() {
  const navigate = useNavigate();
  const [services, setServices] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadServices() {
      try {
        // Hent de offentlige ydelser fra Java-backenden.
        const data = await fetchFromServer("/services", {
          includeAuth: false,
          signal,
        });

        // Alternativ til lokal test med JSON Server.
        // Kommentér Java-kaldet ovenfor ud, og brug koden herunder.
        // const response = await fetch("http://localhost:4000/services", {
        //   signal,
        // });
        // if (!response.ok) {
        //   throw new Error(`HTTP ${response.status}`);
        // }
        // const data = await response.json();

        if (!signal.aborted) {
          setServices(data);
        }
      } catch {
        if (!signal.aborted) {
          setError("Ydelserne kunne ikke hentes.");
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

      <ErrorBanner errorMessage={error} />

      {services === null && !error && <p role="status">Henter ydelser…</p>}
      {services?.length === 0 && <p>Der er ingen ydelser endnu.</p>}

      {services?.length > 0 && (
        <div className="table-responsive">
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Nr.</th>
                <th scope="col">Ydelse</th>
                <th scope="col">Beskrivelse</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service, index) => (
                <tr key={service.id}>
                  <td>{index + 1}</td>
                  <td>{service.navn}</td>
                  <td>{service.beskrivelse}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}