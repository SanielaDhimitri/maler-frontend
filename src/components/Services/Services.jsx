import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import facade, { fetchFromServer } from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./Services.module.css";
//Det er  Child-komponenten modtager,læser props(read only) fra parent + må ikke ændre dem.(hvordan)
function ServiceTable({ services }) {
  return (
    <div className="table-responsive">
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Nr.</th>
            <th scope="col">Ydelse</th>
            <th scope="col">Beskrivelse</th>
          </tr>
        </thead>
        //viser element React i tabellen.
        <tbody>
          {services.map(
            (
              service,
              index, //gennemløber arrayet og returnerer JSX for hver ydelse.
            ) => (
              //key: genkende hver række i listen
              <tr key={service.id}>
                <td>{index + 1}</td>
                <td>{service.navn}</td>
                <td>{service.beskrivelse}</td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}
// Parent-komponenten,henter data fra API'et og gemmer dem i state.
export default function Services() {
  const navigate = useNavigate();
  const isMember = facade.getUserRoles().includes("MEDLEM");

  const offerPath = isMember ? "/medlem/anmodning/ny" : "/tilbud";

  const [services, setServices] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadServices() {
      try {
        //1. Pending – venter på resultatet
        const data = await fetchFromServer("/services", {
          //  forespørgsel til API'et
          includeAuth: false, //uden jwt
          signal, //look siden:anullr med abortcontrol
        });
        // 2.Fulfilled – data er modtaget
        if (!signal.aborted) {
          setServices(data);
          //TEST for error boundary
          //setServices([...data, null]);
        }
      } catch {
        //3 Rejected – forespørgslen mislykkedes
        if (!signal.aborted) {
          setError("Ydelserne kunne ikke hentes.");
        }
      }
    }

    loadServices();

    return () => controller.abort();
  }, []);

  {
    /* hvad react viser i skærmen*/
  }
  return (
    <section className={styles.section}>
      <div className={styles.offerContainer}>
        <button
          type="button"
          className={styles.offerButton}
          onClick={() => navigate(offerPath)}
        >
          {isMember ? "Få et tilbud som medlem →" : "Få et tilbud →"}
        </button>
      </div>

      <Link className={styles.backLink} to="/">
        ← Tilbage til forsiden
      </Link>

      <h1>Vores ydelser</h1>
      {/* errorMessage er en prop der sendes i ErrorBanner */}
      <ErrorBanner errorMessage={error} />
      {/*sides tilstand*/}
      {services === null && !error && <p role="status">Henter ydelser…</p>}
      {services?.length === 0 && <p>Der er ingen ydelser endnu.</p>}
      {services?.length > 0 && <ServiceTable services={services} />}
      {/*Parent sender data til child som props*/}
    </section>
  );
}
// API (/services) → fetchFromServer() → Services (Parent)
// → setServices(data) → State (services) → Props
// → ServiceTable (Child) → Viser en tabel med ydelser
