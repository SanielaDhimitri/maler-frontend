import { useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import styles from './UsersTilbud.module.css';
import facade from '../../apiFacade';

const apiUrl = 'https://api.dhmalerogbyggeservice.dk/api';

export default function UsersTilbud() {
  const { offerId } = useParams();
  const { state } = useLocation();
const token = facade.getToken();
  const offer = state?.offer;

  const [saving, setSaving] = useState(false);
  const [decision, setDecision] = useState('');
  const [error, setError] = useState('');

  if (!token) return <Navigate to="/login" replace />;

  if (!offer || String(offer.id) !== offerId) {
    return (
      <main>
        <h1>Tilbud</h1>
        <p>Åbn tilbuddet fra Min side.</p>
        <Link to="/medlem">← Tilbage til Min side</Link>
      </main>
    );
  }

  async function answerOffer(action) {
    if (saving || decision || offer.status !== 'AFVENTER') return;

    setSaving(true);
    setError('');

    try {
      const response = await fetch(`${apiUrl}/offers/${offerId}/${action}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setError(`Svaret kunne ikke gemmes (${response.status}).`);
        return;
      }

      setDecision(action === 'accept' ? 'Tilbud accepteret' : 'Tilbud afvist');
    } catch {
      setError('Der kunne ikke oprettes forbindelse. Prøv igen.');
    } finally {
      setSaving(false);
    }
  }

 return (
  <main className={styles.card}>
    <h1>Dit tilbud</h1>

    <p className={styles.price}>
      <strong>
        {offer.pris == null
          ? 'Pris ikke angivet'
          : `${Number(offer.pris).toLocaleString('da-DK')} kr. ekskl. moms`}
      </strong>
    </p>

    {offer.beskrivelse && (
      <>
        <h2>Beskrivelse</h2>
        <p>{offer.beskrivelse}</p>
      </>
    )}
    {offer.bemaerkninger && <p>{offer.bemaerkninger}</p>}

    <p
      className={styles.status}
      data-status={
        decision === 'Tilbud afvist'
          ? 'ANNULLERET'
          : decision === 'Tilbud accepteret'
            ? 'ACCEPTERET'
            : offer.status
      }
      role="status"
    >
      {decision || (offer.status === 'AFVENTER' ? 'Afventer dit svar' : offer.status)}
    </p>

    {error && <p role="alert">{error}</p>}

    {offer.status === 'AFVENTER' && !decision && (
      <div className={styles.actions}>
        <button type="button" disabled={saving} onClick={() => answerOffer('accept')}>
          Acceptér tilbud
        </button>
        <button
          type="button"
          className={styles.reject}
          disabled={saving}
          onClick={() => answerOffer('reject')}
        >
          Afvis tilbud
        </button>
      </div>
    )}

    <p>
      <Link to="/medlem">← Tilbage til Min side</Link>
    </p>
  </main>
);}