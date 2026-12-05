import { useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./UserOffers.module.css";

const memberPath = "/medlem";

const statusLabels = {
  AFVENTER: "Afventer dit svar",
  ACCEPTERET: "Tilbud accepteret",
  ANNULLERET: "Tilbud afvist",
};

export default function UserOffers() {
  const { offerId } = useParams();
  const { state } = useLocation();
  const token = facade.getToken();
  const offer = state?.offer;

  if (!token) return <Navigate to="/login" replace />;

  if (!offer || String(offer.id) !== offerId) {
    return (
      <main className={styles.card}>
        <h1>Tilbud</h1>
        <p>Åbn tilbuddet fra Min side.</p>
        <Link to={memberPath}>← Tilbage til Min side</Link>
      </main>
    );
  }

  return <OfferDetails key={offerId} offer={offer} token={token} />;
}

function OfferDetails({ offer, token }) {
  const [saving, setSaving] = useState(false);
  const [decision, setDecision] = useState("");
  const [error, setError] = useState("");

  const status = decision || offer.status;
  const canAnswer = status === "AFVENTER";

  async function answerOffer(action) {
    if (saving || !canAnswer) return;

    setSaving(true);
    setError("");

    try {
      // Gem medlemmets svar i Java-backenden.
      await facade.fetchFromServer(
        `/offers/${encodeURIComponent(offer.id)}/${action}`,
        {
          method: "POST",
          jwt: token,
        },
      );

      setDecision(action === "accept" ? "ACCEPTERET" : "ANNULLERET");
    } catch (error) {
      setError(
        error?.status
          ? `Svaret kunne ikke gemmes (${error.status}).`
          : "Der kunne ikke oprettes forbindelse. Prøv igen.",
      );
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
            ? "Pris ikke angivet"
            : `${Number(offer.pris).toLocaleString("da-DK")} kr. ekskl. moms`}
        </strong>
      </p>

      {offer.beskrivelse && (
        <>
          <h2>Beskrivelse</h2>
          <p>{offer.beskrivelse}</p>
        </>
      )}

      {offer.bemaerkninger && <p>{offer.bemaerkninger}</p>}

      <p className={styles.status} data-status={status} role="status">
        {statusLabels[status] ?? status}
      </p>

      <ErrorBanner errorMessage={error} />

      {canAnswer && <OfferActions saving={saving} onAnswer={answerOffer} />}

      <p>
        <Link to={memberPath}>← Tilbage til Min side</Link>
      </p>
    </main>
  );
}

function OfferActions({ saving, onAnswer }) {
  return (
    <div className={styles.actions}>
      <button
        type="button"
        disabled={saving}
        onClick={() => onAnswer("accept")}
      >
        Acceptér tilbud
      </button>

      <button
        type="button"
        className={styles.reject}
        disabled={saving}
        onClick={() => onAnswer("reject")}
      >
        Afvis tilbud
      </button>

      {saving && <p className="mb-0" role="status">Gemmer svar…</p>}
    </div>
  );
}