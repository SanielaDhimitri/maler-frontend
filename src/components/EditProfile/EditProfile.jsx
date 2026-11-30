
import { useEffect, useState } from 'react';
import facade from '../../apiFacade';
import styles from './EditProfile.module.css';
import { Link, Navigate, useNavigate } from 'react-router-dom';

export default function EditProfile() {
  const navigate = useNavigate();
const [saving, setSaving] = useState(false);

async function handleSubmit(event) {
  event.preventDefault();
  if (saving || !form.email) return;

  setSaving(true);
  setError('');

  try {
    await facade.fetchFromServer('/users/me', {
      method: 'PUT',
     body: {
  navn: form.navn.trim(),
  email: form.email.trim(),
  telefon: form.telefon.trim(),
  adresse: form.adresse.trim(),
},
    });

    navigate('/medlem', { replace: true });
  } catch (err) {
    setError(err.message || 'Ændringerne kunne ikke gemmes.');
    setSaving(false);
  }
}
  const token = facade.getToken();

  const [form, setForm] = useState({
    navn: '',
    email: '',
    telefon: '',
    adresse: ''
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    // Henter brugerens nuværende oplysninger
    async function loadProfile() {
      try {
        const data = await facade.fetchData(
          '/users/me',
          controller.signal
        );

        if (!controller.signal.aborted) {
          setForm({
            navn: data.navn ?? '',
            email: data.email ?? '',
            telefon: data.telefon ?? '',
            adresse: data.adresse ?? ''
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError('Kunne ikke hente oplysninger.');
        }
      }
    }

    loadProfile();

    return () => controller.abort();
  }, [token]);

  // Opdaterer feltet, når brugeren skriver
  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  if (!token) return <Navigate to="/login" replace />;

  return (
    <main className={styles.page}>
      <h1>Rediger oplysninger</h1>
      <p>Her kan du ændre dine oplysninger.</p>

      {error && <p role="alert">{error}</p>}

    <form className={styles.form} onSubmit={handleSubmit}>
        <label>
          Navn
          <input
            name="navn"
            value={form.navn}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          E-mail
       <input
  name="email"
  type="email"
  value={form.email}
  onChange={handleChange}
  required
/>
        </label>

        <label>
          Telefon
          <input
            name="telefon"
            value={form.telefon}
            onChange={handleChange}
          />
        </label>

        <label>
          Adresse
          <input
            name="adresse"
            value={form.adresse}
            onChange={handleChange}
          />
        </label>

        <div className={styles.actions}>
      <button
  type="submit"
  className={styles.saveButton}
  disabled={saving || !form.email}
>
  {saving ? 'Gemmer…' : 'Gem ændringer'}
</button>

          <Link to="/medlem" className={styles.backButton}>
            Annuller
          </Link>
        </div>
      </form>
    </main>
  );
}
