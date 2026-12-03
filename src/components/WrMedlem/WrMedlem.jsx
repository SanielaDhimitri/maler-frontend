import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./WrMedlem.module.css";

const memberPath = "/medlem";

export default function WrMedlem() {
  const token = facade.getToken();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    const { signal } = controller;

    setProfile(null);
    setServices([]);
    setLoadError("");
    setSubmitError("");

    async function loadServices() {
      // Hent de offentlige ydelser fra Java-backenden.
      return facade.fetchFromServer("/services", {
        includeAuth: false,
        signal,
      });

      // Alternativ til lokal test med JSON Server.
      // Kommentér Java-kaldet ovenfor ud, og brug koden herunder.
      // const response = await fetch("http://localhost:4000/services", {
      //   signal,
      // });
      // if (!response.ok) {
      //   throw new Error("Ydelserne kunne ikke hentes.");
      // }
      // return response.json();
    }

    async function loadForm() {
      try {
        const [profileData, servicesData] = await Promise.all([
          facade.fetchFromServer("/users/me", { signal, jwt: token }),
          loadServices(),
        ]);

        if (!signal.aborted) {
          setProfile(profileData);
          setServices(servicesData);
        }
      } catch {
        if (!signal.aborted) {
          setLoadError("Dine oplysninger eller ydelserne kunne ikke hentes.");
        }
      }
    }

    loadForm();
    return () => controller.abort();
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending || !profile) return;

    setSubmitError("");

    const fields = new FormData(event.currentTarget);
    const serviceId = fields.get("serviceId");
    const beskrivelse = String(fields.get("beskrivelse") ?? "").trim();
    const selectedService = services.find(
      (service) => String(service.id) === serviceId,
    );

    if (!selectedService?.navn || !beskrivelse) {
      setSubmitError("Vælg en ydelse og beskriv opgaven.");
      return;
    }

    const [fornavn = "", ...surnameParts] = (profile.navn ?? "")
      .trim()
      .split(/\s+/);
    const efternavn = surnameParts.join(" ");

    setSending(true);

    try {
      // Send forespørgslen med medlemmets JWT.
      await facade.fetchFromServer("/workrequests", {
        method: "POST",
        jwt: token,
        body: {
          fornavn,
          efternavn,
          services: [selectedService.navn],
          beskrivelse,
        },
      });

      navigate(memberPath, { replace: true });
    } catch (error) {
      setSubmitError(
        error?.status
          ? `Anmodningen kunne ikke sendes (${error.status}).`
          : "Der kunne ikke oprettes forbindelse. Prøv igen.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <main className={styles.sfond}>
      <section className={styles.tilbud}>
        <h1>Bed om et tilbud</h1>

        <ErrorBanner errorMessage={loadError} />
        {!profile && !loadError && (
          <p role="status">Henter oplysninger og ydelser…</p>
        )}

        {profile && (
          <>
            <div className={styles.profile}>
              <h2>Mine oplysninger</h2>
              <p><strong>Navn:</strong> {profile.navn}</p>
              <p><strong>E-mail:</strong> {profile.email}</p>
              <p><strong>Telefon:</strong> {profile.telefon || "—"}</p>
              <p><strong>Adresse:</strong> {profile.adresse || "—"}</p>
            </div>

            <form onSubmit={handleSubmit}>
              <p>
                <label>
                  Vælg ydelse
                  <select
                    name="serviceId"
                    defaultValue=""
                    disabled={sending || services.length === 0}
                    required
                  >
                    <option value="" disabled>Vælg en ydelse</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.navn}
                      </option>
                    ))}
                  </select>
                </label>
              </p>

              {services.length === 0 && (
                <p>Der er ingen ydelser at vælge imellem.</p>
              )}

              <p>
                <label>
                  Beskriv opgaven
                  <textarea name="beskrivelse" disabled={sending} required />
                </label>
              </p>

              <ErrorBanner errorMessage={submitError} />

              <button type="submit" disabled={sending || services.length === 0}>
                {sending ? "Sender…" : "Send forespørgsel"}
              </button>
            </form>
          </>
        )}

        <Link to={memberPath} className={styles.backButton}>
          ← Tilbage til Min side
        </Link>
      </section>
    </main>
  );
}