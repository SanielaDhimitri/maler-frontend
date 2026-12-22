import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./MemberWorkRequests.module.css";

const memberPath = "/medlem";
const MEMBER_DRAFT_KEY = "memberWorkRequestDraft";

function getMemberDraft() {
  const savedDraft = sessionStorage.getItem(MEMBER_DRAFT_KEY);

  if (!savedDraft) {
    return { serviceId: "", description: "" };
  }

  try {
    return JSON.parse(savedDraft);
  } catch {
    sessionStorage.removeItem(MEMBER_DRAFT_KEY);
    return { serviceId: "", description: "" };
  }
}

export default function MemberWorkRequests() {
  const token = facade.getToken();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [sending, setSending] = useState(false);
  const [serviceId, setServiceId] = useState(
  () => getMemberDraft().serviceId ?? "",
);

const [description, setDescription] = useState(
  () => getMemberDraft().description ?? "",
);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    const { signal } = controller;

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

    queueMicrotask(() => {
      if (signal.aborted) return;

      setProfile(null);
      setServices([]);
      setLoadError("");
      setSubmitError("");
      void loadForm();
    });

    return () => controller.abort();
  }, [token]);

    useEffect(() => {
    if (!token) return;

    if (!serviceId && !description.trim()) {
      sessionStorage.removeItem(MEMBER_DRAFT_KEY);
      return;
    }

    sessionStorage.setItem(
      MEMBER_DRAFT_KEY,
      JSON.stringify({
        serviceId,
        description,
      }),
    );
  }, [token, serviceId, description]);

  if (!token) return <Navigate to="/login" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending || !profile) return;

    setSubmitError("");

    const beskrivelse = description.trim();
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
      sessionStorage.removeItem(MEMBER_DRAFT_KEY);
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
              <p>
                <strong>Navn:</strong> {profile.navn}
              </p>
              <p>
                <strong>E-mail:</strong> {profile.email}
              </p>
              <p>
                <strong>Telefon:</strong> {profile.telefon || "—"}
              </p>
              <p>
                <strong>Adresse:</strong> {profile.adresse || "—"}
              </p>
            </div>

            <MemberRequestForm
              services={services}
              serviceId={serviceId}
              description={description}
              onServiceChange={setServiceId}
              onDescriptionChange={setDescription}
              onSubmit={handleSubmit}
              sending={sending}
              submitError={submitError}
            />
          </>
        )}

        <Link to={memberPath} className={styles.backButton}>
          ← Tilbage til Min side
        </Link>
      </section>
    </main>
  );
}

function MemberRequestForm({
  services,
  serviceId,
  description,
  onServiceChange,
  onDescriptionChange,
  onSubmit,
  sending,
  submitError,
}) {
  const hasServices = services.length > 0;

  return (
    <form onSubmit={onSubmit}>
      <p>
        <label>
          Vælg ydelse
          <select
            name="serviceId"
            value={serviceId}
            onChange={(event) => onServiceChange(event.target.value)}
            disabled={sending || !hasServices}
            required
          >
            <option value="" disabled>
              Vælg en ydelse
            </option>
            {services.map((service) => (
              <option key={service.id} value={String(service.id)}>
                {service.navn}
              </option>
            ))}
          </select>
        </label>
      </p>

      {!hasServices && <p>Der er ingen ydelser at vælge imellem.</p>}

      <p>
        <label>
          Beskriv opgaven
          <textarea
            name="beskrivelse"
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            disabled={sending}
            required
          />
        </label>
      </p>

      <ErrorBanner errorMessage={submitError} />

      <button type="submit" disabled={sending || !hasServices}>
        {sending ? "Sender…" : "Send forespørgsel"}
      </button>
    </form>
  );
}
