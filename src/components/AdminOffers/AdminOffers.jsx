import { useEffect, useState } from "react"; //Hooks
import { Link, Navigate, useParams } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./AdminOffers.module.css";

// URL til lokal test med JSON Server.
// const jsonServerUrl = "http://localhost:4000";

export default function AdminOffers() {
  const { requestId } = useParams();
  const token = facade.getToken();

  if (!token) return <Navigate to="/login" replace />;

  if (!facade.getUserRoles().includes("ADMIN")) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return <OfferDetails key={requestId} requestId={requestId} token={token} />;
}

function OfferDetails({ requestId, token }) {
  const requestEndpoint = `/workrequests/${encodeURIComponent(requestId)}`;

  const [request, setRequest] = useState(null);
  const [offer, setOffer] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    setLoadError("");
    setRequest(null);
    setOffer(null);

    async function loadDetails() {
      try {
        // Hent anmodningen og tilbuddene fra Java-backenden.
        const options = { signal, jwt: token };
        const [requestData, offersData] = await Promise.all([
          facade.fetchFromServer(requestEndpoint, options),
          facade.fetchFromServer("/offers", options),
        ]);

        // Alternativ til lokal test med JSON Server.
        // Kommentér Java-kaldene ovenfor ud, og brug koden herunder.
        // const [requestResponse, offersResponse] = await Promise.all([
        //   fetch(`${jsonServerUrl}${requestEndpoint}`, { signal }),
        //   fetch(`${jsonServerUrl}/offers`, { signal }),
        // ]);
        // if (!requestResponse.ok || !offersResponse.ok) {
        //   throw new Error("Anmodningen og tilbuddene kunne ikke hentes.");
        // }
        // const [requestData, offersData] = await Promise.all([
        //   requestResponse.json(),
        //   offersResponse.json(),
        // ]);

        if (signal.aborted) return;

        const requestOffers = offersData.filter(
          (item) => String(item.workRequestId) === requestId,
        );
        const accepted = requestOffers.find(
          (item) => item.status === "ACCEPTERET",
        );
        const pending = requestOffers.find(
          (item) => item.status === "AFVENTER",
        );

        setOffer(accepted ?? pending ?? null);
        setRequest(requestData);
      } catch {
        if (!signal.aborted) {
          setLoadError("Anmodningen og tilbuddene kunne ikke hentes.");
        }
      }
    }

    loadDetails();
    return () => controller.abort();
  }, [requestEndpoint, requestId, token]);

  const canSaveOffer =
    request &&
    request.status !== "ANNULLERET" &&
    offer?.status !== "ACCEPTERET";

  async function saveOffer({ price, description }) {
    if (!canSaveOffer || saving) return;

    const pris = Number(price);
    const beskrivelse = offer ? offer.beskrivelse : description.trim();

    if (!Number.isFinite(pris) || pris <= 0) {
      setSaveError("Angiv en gyldig pris.");
      return;
    }

    if (!offer && !beskrivelse) {
      setSaveError("Skriv en beskrivelse.");
      return;
    }

    const offerEndpoint = offer
      ? `/offers/${encodeURIComponent(offer.id)}`
      : "/offers";
    const method = offer ? "PUT" : "POST";
    const body = {
      pris,
      beskrivelse,
      bemaerkninger: offer?.bemaerkninger ?? "",
      ...(offer ? {} : { workRequestId: request.id }),
    };

    setSaving(true);
    setSaveError("");

    try {
      // Gem tilbuddet i Java-backenden.
      const savedOffer = await facade.fetchFromServer(offerEndpoint, {
        method,
        body,
        jwt: token,
      });

      // Alternativ til lokal test med JSON Server.
      // Kommentér Java-kaldet ovenfor ud, og brug koden herunder.
      // const response = await fetch(`${jsonServerUrl}${offerEndpoint}`, {
      //   method: offer ? "PATCH" : "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(offer ? body : { ...body, status: "AFVENTER" }),
      // });
      // if (!response.ok) {
      //   throw new Error("Tilbuddet kunne ikke gemmes.");
      // }
      // const savedOffer = await response.json();

      setOffer(savedOffer);
      setEditing(false);
    } catch {
      setSaveError("Tilbuddet kunne ikke gemmes.");
    } finally {
      setSaving(false);
    }
  }

  function cancelEdit() {
    setSaveError("");
    setEditing(false);
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Anmodning #{requestId}</h1>

      <ErrorBanner errorMessage={loadError} />
      {!request && !loadError && (
        <p role="status">Henter anmodning og tilbud…</p>
      )}

      {request && (
        <div className={styles.details}>
          <section className={styles.card}>
            <h2>Kundeoplysninger</h2>
            <p>{request.userId == null ? "Gæst" : "Medlem"}</p>
            <p>
              {request.fornavn} {request.efternavn}
            </p>
            <p>E-mail: {request.email}</p>
            <p>Telefon: {request.telefon}</p>
            <p>Adresse: {request.adresse}</p>
          </section>

          <section className={styles.card}>
            <h2>Opgavebeskrivelse</h2>
            {request.services?.length > 0 && (
              <p>Valgte ydelser: {request.services.join(", ")}</p>
            )}
            <pre className={styles.description}>{request.beskrivelse}</pre>
            <p>Status: {request.status}</p>
          </section>

          <section className={styles.card}>
            <h2>Tilbud</h2>
            {!offer && <p>Intet aktivt tilbud.</p>}

            {offer && (
              <article>
                <h3 className={styles.price}>
                  {offer.pris == null
                    ? "Pris ikke angivet"
                    : `${Number(offer.pris).toLocaleString("da-DK")} kr.`}
                </h3>
                <p>Status: {offer.status}</p>
                <p>{offer.beskrivelse}</p>
                {offer.bemaerkninger && <p>{offer.bemaerkninger}</p>}

                {canSaveOffer && !editing && (
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => setEditing(true)}
                  >
                    Rediger pris
                  </button>
                )}
              </article>
            )}

            {canSaveOffer && (!offer || editing) && (
              <OfferForm
                offer={offer}
                onSave={saveOffer}
                onCancel={cancelEdit}
                saving={saving}
                saveError={saveError}
              />
            )}
          </section>
        </div>
      )}

      <nav className={styles.navigation} aria-label="Tilbage til listen">
        <Link className={styles.secondaryButton} to="/admin/anmodninger">
          ← Tilbage til anmodninger
        </Link>
      </nav>
    </main>
  );
}

function OfferForm({ offer, onSave, onCancel, saving, saveError }) {
  const [price, setPrice] = useState(String(offer?.pris ?? ""));
  const [description, setDescription] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSave({ price, description });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor="offer-price">Pris (kr. ekskl. moms)</label>
        <input
          id="offer-price"
          name="pris"
          type="number"
          min="0.01"
          step="0.01"
          className={styles.input}
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          disabled={saving}
          required
        />
      </div>

      {!offer && (
        <div className={styles.field}>
          <label htmlFor="offer-description">Beskrivelse</label>
          <textarea
            id="offer-description"
            name="beskrivelse"
            rows={4}
            className={styles.input}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            disabled={saving}
            required
          />
        </div>
      )}

      <ErrorBanner errorMessage={saveError} />

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={saving}
        >
          {saving ? "Gemmer…" : offer ? "Gem pris" : "Opret tilbud"}
        </button>

        {offer && (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onCancel}
            disabled={saving}
          >
            Annuller
          </button>
        )}
      </div>
    </form>
  );
}
