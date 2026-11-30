import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import styles from './WrMedlem.module.css';
import facade from '../../apiFacade';

const apiUrl = 'https://api.dhmalerogbyggeservice.dk/api';

export default function WrMedlem() {
const token = facade.getToken();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function loadForm() {
      try {
        const [profileResponse, servicesResponse] = await Promise.all([
          fetch(`${apiUrl}/users/me`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          }),
          fetch(`${apiUrl}/services`, { signal: controller.signal }),
        ]);

        if (!profileResponse.ok || !servicesResponse.ok) {
          throw new Error('Dine oplysninger eller ydelserne kunne ikke hentes.');
        }

        const [profileData, servicesData] = await Promise.all([
          profileResponse.json(),
          servicesResponse.json(),
        ]);

        if (!controller.signal.aborted) {
          setProfile(profileData);
          setServices(servicesData);
        }
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message);
      }
    }

    loadForm();
    return () => controller.abort();
  }, [token]);

  if (!token) return <Navigate to="/login" replace />;

  async function handleSubmit(event) {
  event.preventDefault();
  if (sending || !profile) return;

  const formData = new FormData(event.currentTarget);
  const serviceId = formData.get('serviceId');
  const beskrivelse = String(formData.get('beskrivelse') ?? '').trim();

  const selectedService = services.find(
    (service) => String(service.id) === serviceId
  );

  if (!selectedService?.navn || !beskrivelse) {
    setSubmitError('Vælg en ydelse og beskriv opgaven.');
    return;
  }

  setSending(true);

const [fornavn = '', ...mbiemrat] = (profile.navn ?? '').trim().split(/\s+/);
const efternavn = mbiemrat.join(' ');

  setSubmitError('');

  try {
    const response = await fetch(`${apiUrl}/workrequests`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },

    body: JSON.stringify({
  fornavn,
  efternavn,
  services: [selectedService.navn],
  beskrivelse,
}),
});

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      setSubmitError(
        error?.message || `Anmodningen kunne ikke sendes (${response.status}).`
      );
      return;
    }

    navigate('/medlem', { replace: true });
  } catch {
    setSubmitError('Der kunne ikke oprettes forbindelse. Prøv igen.');
  } finally {
    setSending(false);
  }
}

  return (
    <main className={styles.sfond}>
      <section className={styles.tilbud}>
        <h1>Bed om et tilbud</h1>

        {loadError && <p role="alert">{loadError}</p>}
        {!profile && !loadError && <p>Henter oplysninger og ydelser…</p>}

        {profile && (
          <>
          <div className={styles.profile}>
  <h2>Mine oplysninger</h2>
  <p><strong>Navn:</strong> {profile.navn}</p>
  <p><strong>E-mail:</strong> {profile.email}</p>
  <p><strong>Telefon:</strong> {profile.telefon || '—'}</p>
  <p><strong>Adresse:</strong> {profile.adresse || '—'}</p>
</div>

            <form onSubmit={handleSubmit}>
              <p>
                <label>
                  Vælg ydelse
                  <select name="serviceId" defaultValue="" required>
                    <option value="" disabled>Vælg en ydelse</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.navn}
                      </option>
                    ))}
                  </select>
                </label>
              </p>

              {services.length === 0 && <p>Der er ingen ydelser at vælge imellem.</p>}

              <p>
                <label>
                  Beskriv opgaven
                  <textarea name="beskrivelse" required />
                </label>
              </p>

              {submitError && <p role="alert">{submitError}</p>}

              <button type="submit" disabled={sending || services.length === 0}>
                {sending ? 'Sender…' : 'Send forespørgsel'}
              </button>
            </form>
          </>
        )}

      <Link to="/medlem" className={styles.backButton}>
  ← Tilbage til Min side
</Link>
      </section>
    </main>
  );
}