import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchFromServer } from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./WorkRequestForm.module.css";
import RequestSuccess from "./RequestSuccess.jsx";


const emptyFields = {
  fornavn: "",
  efternavn: "",
  email: "",
  serviceId: "",
  telefon: "",
  adresse: "",
  beskrivelse: "",
};

const capitalizedFields = ["fornavn", "efternavn", "adresse", "beskrivelse"];

function capitalizeFirstLetter(text) {
  return text.replace(
    /^(\s*)(\p{L})/u,
    (_, spaces, letter) => spaces + letter.toLocaleUpperCase("da-DK"),
  );
}

export default function WorkRequestForm() {
  const [fields, setFields] = useState(emptyFields);
  const [services, setServices] = useState(null);
  const [servicesError, setServicesError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [isSending, setIsSending] = useState(false);

  const hasServices = Boolean(services?.length);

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
        //   throw new Error("Ydelserne kunne ikke hentes.");
        // }
        // const data = await response.json();

        if (!signal.aborted) {
          setServices(data);
        }
      } catch {
        if (!signal.aborted) {
          setServicesError(
            "Ydelserne kunne ikke hentes. Prøv at genindlæse siden.",
          );
        }
      }
    }

    loadServices();
    return () => controller.abort();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    const updatedValue = capitalizedFields.includes(name)
      ? capitalizeFirstLetter(value)
      : value;

    setFields((current) => ({ ...current, [name]: updatedValue }));

    if (name === "email") setEmailError("");
    if (name === "telefon") setPhoneError("");
  }

  function handleInvalidEmail(event) {
    event.preventDefault();
    setEmailError(
      event.currentTarget.validity.valueMissing
        ? "Indtast din e-mailadresse."
        : "Ugyldig e-mailadresse. Husk @.",
    );
  }

  function handleInvalidPhone(event) {
    event.preventDefault();
    setPhoneError(
      event.currentTarget.validity.valueMissing
        ? "Indtast dit telefonnummer."
        : "Telefonnummeret må kun indeholde tal.",
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSending || !hasServices) return;

    setSubmitError("");
    setSubmitSuccess("");

    const service = services.find(
      (item) => String(item.id) === fields.serviceId,
    );

    if (!service?.navn) {
      setSubmitError("Vælg en ydelse.");
      return;
    }

    const request = {
      fornavn: fields.fornavn.trim(),
      efternavn: fields.efternavn.trim(),
      email: fields.email.trim(),
      telefon: fields.telefon.trim(),
      adresse: fields.adresse.trim(),
      beskrivelse: fields.beskrivelse.trim(),
      services: [service.navn],
    };

    setIsSending(true);

    try {
      // Gæster kan sende en forespørgsel uden JWT.
      await fetchFromServer("/workrequests", {
        method: "POST",
        includeAuth: false,
        body: request,
      });

      setFields(emptyFields);
      setEmailError("");
      setPhoneError("");
      setSubmitSuccess(
        "Vi har modtaget din besked og vender tilbage til dig på e-mail.",
      );
    } catch (error) {
      setSubmitError(
        error?.status
          ? `Forespørgslen kunne ikke sendes (${error.status}).`
          : "Forespørgslen kunne ikke sendes. Prøv igen.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className={styles.sfond}>
      <Link className={styles.backLink} to="/">
        ← Tilbage til forsiden
      </Link>

      <section id="tilbud" className={styles.tilbud}>
        <h2>Bed om et tilbud</h2>
        <p>Du kan sende en forespørgsel uden at logge ind.</p>

        <GuestRequestForm
          fields={fields}
          services={services}
          servicesError={servicesError}
          emailError={emailError}
          phoneError={phoneError}
          submitError={submitError}
          submitSuccess={submitSuccess}
          isSending={isSending}
          onChange={updateField}
          onSubmit={handleSubmit}
          onInvalidEmail={handleInvalidEmail}
          onInvalidPhone={handleInvalidPhone}
        />
      </section>
    </div>
  );
}

function GuestRequestForm({
  fields,
  services,
  servicesError,
  emailError,
  phoneError,
  submitError,
  submitSuccess,
  isSending,
  onChange,
  onSubmit,
  onInvalidEmail,
  onInvalidPhone,
}) {
  const hasServices = Boolean(services?.length);

  return (
    <form onSubmit={onSubmit}>
      <p>
        <label>
          Fornavn
          <input
            name="fornavn"
            autoComplete="given-name"
            value={fields.fornavn}
            onChange={onChange}
            disabled={isSending}
          />
        </label>
      </p>

      <p>
        <label>
          Efternavn
          <input
            name="efternavn"
            autoComplete="family-name"
            value={fields.efternavn}
            onChange={onChange}
            disabled={isSending}
          />
        </label>
      </p>

      <p>
        <label>
          E-mail
          <input
            name="email"
            type="email"
            autoComplete="email"
            value={fields.email}
            onChange={onChange}
            onInvalid={onInvalidEmail}
            disabled={isSending}
            required
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "request-email-error" : undefined}
          />
        </label>

        {emailError && (
          <span id="request-email-error" className={styles.fieldError} role="alert">
            {emailError}
          </span>
        )}
      </p>

      <p>
        <label>
          Vælg en ydelse
          <select
            name="serviceId"
            value={fields.serviceId}
            onChange={onChange}
            disabled={isSending || !hasServices}
            required
          >
            <option value="" disabled>Vælg en ydelse</option>
            {services?.map((service) => (
              <option key={service.id} value={String(service.id)}>
                {service.navn}
              </option>
            ))}
          </select>
        </label>
      </p>

      {services === null && !servicesError && (
        <p role="status">Henter ydelser…</p>
      )}
      {services?.length === 0 && <p>Der er ingen ydelser at vælge endnu.</p>}
      <ErrorBanner errorMessage={servicesError} />

      <p>
        <label>
          Telefon
          <input
            name="telefon"
            type="tel"
            autoComplete="tel"
            inputMode="numeric"
            pattern="[0-9]+"
            value={fields.telefon}
            onChange={onChange}
            onInvalid={onInvalidPhone}
            disabled={isSending}
            required
            aria-invalid={Boolean(phoneError)}
            aria-describedby={phoneError ? "request-phone-error" : undefined}
          />
        </label>

        {phoneError && (
          <span id="request-phone-error" className={styles.fieldError} role="alert">
            {phoneError}
          </span>
        )}
      </p>

      <p>
        <label>
          Adresse
          <input
            name="adresse"
            autoComplete="street-address"
            value={fields.adresse}
            onChange={onChange}
            disabled={isSending}
          />
        </label>
      </p>

      <p>
        <label>
          Beskriv opgaven
          <textarea
            name="beskrivelse"
            value={fields.beskrivelse}
            onChange={onChange}
            disabled={isSending}
          />
        </label>
      </p>

      <button type="submit" disabled={isSending || !hasServices}>
        {isSending ? "Sender…" : "Send forespørgsel"}
      </button>

      <ErrorBanner errorMessage={submitError} />
      {submitSuccess && <RequestSuccess message={submitSuccess} />}
    </form>
  );
}