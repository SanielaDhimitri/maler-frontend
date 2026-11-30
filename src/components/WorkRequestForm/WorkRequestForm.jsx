import { useEffect, useState } from 'react';
import styles from './WorkRequestForm.module.css';

const apiUrl = 'https://api.dhmalerogbyggeservice.dk/api';

function capitalizeFirstLetter(event) {
  const field = event.currentTarget;
  const text = field.value.replace(
    /^(\s*)(\p{L})/u,
    (_, spaces, letter) => spaces + letter.toLocaleUpperCase('da-DK')
  );

  if (text !== field.value) {
    field.value = text;
  }
}

export default function WorkRequestForm() {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState('');
  const [servicesError, setServicesError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadServices() {
      try {
        const response = await fetch(`${apiUrl}/services`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Ydelserne kunne ikke hentes.');
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setServices(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setServicesError('Ydelserne kunne ikke hentes. Prøv at genindlæse siden.');
        }
      }
    }

    loadServices();
    return () => controller.abort();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSending) return;

    const form = event.currentTarget;
    const fields = new FormData(form);

    setSubmitError('');
    setSubmitSuccess('');

    // Finder navnet på den valgte ydelse.
    const serviceId = fields.get('serviceId');
    const service = services.find((item) => String(item.id) === serviceId);

    if (!service?.navn) {
      setSubmitError('Vælg en ydelse.');
      return;
    }

    const request = {
      fornavn: fields.get('fornavn').trim(),
      efternavn: fields.get('efternavn').trim(),
      email: fields.get('email').trim(),
      telefon: fields.get('telefon').trim(),
      adresse: fields.get('adresse').trim(),
      beskrivelse: fields.get('beskrivelse').trim(),
      services: [service.navn],
    };

    setIsSending(true);

    try {
      const response = await fetch(`${apiUrl}/workrequests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(
          error?.message || `Forespørgslen kunne ikke sendes (${response.status}).`
        );
      }

      form.reset();
      setSelectedService('');
      setEmailError('');
      setPhoneError('');
      setSubmitSuccess('Din forespørgsel er sendt.');
    } catch (error) {
      setSubmitError(error.message || 'Forespørgslen kunne ikke sendes.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className={styles.sfond}>
      <section id="tilbud" className={styles.tilbud}>
        <h2>Bed om et tilbud</h2>
        <p>Du kan sende en forespørgsel uden at logge ind.</p>

        <form onSubmit={handleSubmit}>
          <p>
            <label>
              Fornavn
              <input name="fornavn" onChange={capitalizeFirstLetter} />
            </label>
          </p>

          <p>
            <label>
              Efternavn
              <input name="efternavn" onChange={capitalizeFirstLetter} />
            </label>
          </p>

          <p>
            <label>
              E-mail
              <input
                name="email"
                type="email"
                required
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'request-email-error' : undefined}
                onChange={() => setEmailError('')}
                onInvalid={(event) => {
                  event.preventDefault();
                  setEmailError(
                    event.currentTarget.validity.valueMissing
                      ? 'Indtast din e-mailadresse.'
                      : 'Ugyldig e-mailadresse. Husk @.'
                  );
                }}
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
                required
                value={selectedService}
                onChange={(event) => setSelectedService(event.target.value)}
              >
                <option value="" disabled>Vælg en ydelse</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.navn}
                  </option>
                ))}
              </select>
            </label>
            {servicesError && (
              <span className={styles.fieldError} role="alert">{servicesError}</span>
            )}
          </p>

          <p>
            <label>
              Telefon
              <input
                name="telefon"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]+"
                required
                aria-invalid={Boolean(phoneError)}
                aria-describedby={phoneError ? 'request-phone-error' : undefined}
                onChange={() => setPhoneError('')}
                onInvalid={(event) => {
                  event.preventDefault();
                  setPhoneError(
                    event.currentTarget.validity.valueMissing
                      ? 'Indtast dit telefonnummer.'
                      : 'Telefonnummeret må kun indeholde tal.'
                  );
                }}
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
              <input name="adresse" onChange={capitalizeFirstLetter} />
            </label>
          </p>

          <p>
            <label>
              Beskriv opgaven
              <textarea name="beskrivelse" onChange={capitalizeFirstLetter} />
            </label>
          </p>

          <button type="submit" disabled={isSending}>
            {isSending ? 'Sender…' : 'Send forespørgsel'}
          </button>

          {submitError && (
            <p className={styles.fieldError} role="alert">{submitError}</p>
          )}
          {submitSuccess && <p role="status">{submitSuccess}</p>}
        </form>
      </section>
    </div>
  );
}