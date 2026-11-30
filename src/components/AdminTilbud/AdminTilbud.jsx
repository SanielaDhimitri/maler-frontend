import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import styles from './AdminTilbud.module.css';
import facade from '../../apiFacade';

const apiUrl = 'https://api.dhmalerogbyggeservice.dk/api';

export default function AdminTilbud() {
  const { requestId } = useParams();
  const token = facade.getToken();

  if (!token) return <Navigate to="/login" replace />;

  return <OfferDetails key={requestId} requestId={requestId} token={token} />;
}

function OfferDetails({ requestId, token }) {
  const [request, setRequest] = useState(null);
  const [offer, setOffer] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const options = {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    };

    async function loadDetails() {
      try {
        const [requestResponse, offersResponse] = await Promise.all([
          fetch(`${apiUrl}/workrequests/${requestId}`, options),
          fetch(`${apiUrl}/offers`, options),
        ]);

        if (!requestResponse.ok) {
          throw new Error(`Anmodningen kunne ikke hentes (${requestResponse.status}).`);
        }

        if (!offersResponse.ok) {
          throw new Error(`Tilbuddet kunne ikke hentes (${offersResponse.status}).`);
        }

        const [requestData, offersData] = await Promise.all([
          requestResponse.json(),
          offersResponse.json(),
        ]);

        if (controller.signal.aborted) return;

        const requestOffers = offersData.filter(
          (item) => String(item.workRequestId) === requestId
        );
        const accepted = requestOffers.find(
          (item) => item.status === 'ACCEPTERET'
        );
        const pending = requestOffers.find(
          (item) => item.status === 'AFVENTER'
        );

        setOffer(accepted ?? pending ?? null);
        setRequest(requestData);
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error.message);
      }
    }

    loadDetails();
    return () => controller.abort();
  }, [requestId, token]);

  const canSaveOffer =
    request &&
    request.status !== 'ANNULLERET' &&
    offer?.status !== 'ACCEPTERET';

  async function saveOffer(event) {
    event.preventDefault();
    if (!canSaveOffer || saving) return;

    const fields = new FormData(event.currentTarget);
    const pris = Number(fields.get('pris'));
    const beskrivelse = offer
      ? offer.beskrivelse
      : String(fields.get('beskrivelse') ?? '').trim();

    if (!Number.isFinite(pris) || pris <= 0) {
      setSaveError('Angiv en gyldig pris.');
      return;
    }

    if (!offer && !beskrivelse) {
      setSaveError('Skriv en beskrivelse.');
      return;
    }

    setSaving(true);
    setSaveError('');

    try {
      const offerPath = offer ? `/offers/${offer.id}` : '/offers';
      const response = await fetch(`${apiUrl}${offerPath}`, {
        method: offer ? 'PUT' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pris,
          beskrivelse,
          bemaerkninger: offer?.bemaerkninger ?? '',
          ...(offer ? {} : { workRequestId: request.id }),
        }),
      });

      if (!response.ok) {
        throw new Error(`Tilbuddet kunne ikke gemmes (${response.status}).`);
      }

      const savedOffer = await response.json();
      setOffer(savedOffer);
      setEditing(false);
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>Anmodning #{requestId}</h1>

      {loadError && <p role="alert">{loadError}</p>}
      {!request && !loadError && <p>Henter anmodning og tilbud…</p>}

      {request && (
        <section className={styles.details}>
          <h2>Kundeoplysninger</h2>
          <p>{request.userId == null ? 'Gæst' : 'Medlem'}</p>
          <p>{request.fornavn} {request.efternavn}</p>
          <p>E-mail: {request.email}</p>
          <p>Telefon: {request.telefon}</p>
          <p>Adresse: {request.adresse}</p>

          <h2>Opgavebeskrivelse</h2>
          {request.services?.length > 0 && (
            <p>Valgte ydelser: {request.services.join(', ')}</p>
          )}
          <p style={{ whiteSpace: 'pre-wrap' }}>{request.beskrivelse}</p>
          <p>Status: {request.status}</p>

          <h2>Tilbud</h2>
          {!offer && <p>Intet aktivt tilbud.</p>}

          {offer && (
            <article>
              <h3>
                {offer.pris == null
                  ? 'Pris ikke angivet'
                  : `${Number(offer.pris).toLocaleString('da-DK')} kr.`}

                {canSaveOffer && !editing && (
                  <button
                    type="button"
                    className={styles.actionButton}
                    aria-label="Rediger pris"
                    onClick={() => setEditing(true)}
                  >
                    ✏️
                  </button>
                )}
              </h3>
              <p>Status: {offer.status}</p>
              <p>{offer.beskrivelse}</p>
              {offer.bemaerkninger && <p>{offer.bemaerkninger}</p>}
            </article>
          )}

          {canSaveOffer && (!offer || editing) && (
            <form onSubmit={saveOffer}>
              <label>
                Pris (kr. ekskl. moms)
                <input
                  name="pris"
                  type="number"
                  min="0.01"
                  step="0.01"
                  defaultValue={offer?.pris ?? ''}
                  required
                />
              </label>

              {!offer && (
                <label>
                  Beskrivelse
                  <textarea name="beskrivelse" required />
                </label>
              )}

              {saveError && <p role="alert">{saveError}</p>}

              <button type="submit" className={styles.actionButton} disabled={saving}>
                {saving ? 'Gemmer…' : offer ? 'Gem pris' : 'Opret tilbud'}
              </button>

              {editing && (
                <button
                  type="button"
               className={`${styles.actionButton} ${styles.cancelButton}`}
                  disabled={saving}
                  onClick={() => {
                    setSaveError('');
                    setEditing(false);
                  }}
                >
                  Annuller
                </button>
              )}
            </form>
          )}
        </section>
      )}

      <nav className={styles.pageActions} aria-label="Tilbage til listen">
        <Link className={styles.actionButton} to="/admin/anmodninger">
          ← Tilbage til anmodninger
        </Link>
      </nav>
    </main>
  );
}