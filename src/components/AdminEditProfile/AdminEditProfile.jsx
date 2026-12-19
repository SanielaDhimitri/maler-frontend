import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./AdminEditProfile.module.css";

//uændret adresse=deklareres 1 gang 
const usersPath = "/admin/brugere";

export default function AdminEditProfile() {
  const { userId } = useParams(); //læs parametre fra URL=id 5

//mangler token
  if (!facade.getToken()) {
    return <Navigate to="/login" replace />;
  }
//adgangskontrol i frontend= mangler Admin
  if (!facade.getUserRoles().includes("ADMIN")) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return <EditProfileForm key={userId} userId={userId} />;
}

function EditProfileForm({ userId }) {
  //skifte side=Hook fra React Router
  const navigate = useNavigate();
  const userEndpoint = `/users/${encodeURIComponent(userId)}`;

  // URL til lokal test med JSON Server.
  // const userUrl = `http://localhost:4000${userEndpoint}`;

  const [profile, setProfile] = useState(null);//gemmer en verdi som opdateres
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");
//Knappen af login er deaktiveret mens adgangskoden gemmes
  const busy = saving || resettingPassword;

useEffect(() => {

  const controller = new AbortController();                      // Gør det muligt at afbryde HTTP-kaldet.
  async function loadProfile() {                                 // Henter brugerens profil fra API'et.
    try {
      const user = await facade.fetchFromServer(userEndpoint, {  // Sender fx GET /users/5 og venter på svaret.
        signal: controller.signal,                               // Knytter kaldet til controlleren, så det kan afbrydes.
      });


        // Alternativ til lokal test med JSON Server.
        // const response = await fetch(userUrl, { signal: controller.signal });
        // if (!response.ok) {
        //   throw new Error("Brugeren kunne ikke hentes.");
        // }
        // const user = await response.json();

        if (controller.signal.aborted) return;
// Gem oplysningerne fra API'et i formularens state.
        setProfile({
          navn: user.navn ?? "",
          email: user.email ?? "",
          telefon: user.telefon ?? "",
          adresse: user.adresse,
        });
        // Vis kun en fejlbesked, hvis kaldet ikke blev afbrudt.
      } catch {
        if (!controller.signal.aborted) {
          setLoadError("Brugeren kunne ikke hentes.");
        }
      }
    }

     // henter brugerens profil.
    loadProfile();

    // Giver React en funktion, der kan afbryde API-kaldet.
    return () => controller.abort();
  }, [userEndpoint]);

  function updateField(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (busy || !profile) return;

    const changes = {
      navn: profile.navn.trim(),
      email: profile.email.trim(),
      telefon: profile.telefon.trim(),
      adresse: profile.adresse,
    };

    if (!changes.navn) {
      setSaveError("Indtast et navn.");
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
      await facade.fetchFromServer(userEndpoint, {
        method: "PUT",
        body: changes,
      });

      // Alternativ til lokal test med JSON Server.
      // const response = await fetch(userUrl, {
      //   method: "PATCH",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(changes),
      // });
      // if (!response.ok) {
      //   throw new Error("Brugeren kunne ikke gemmes.");
      // }

      navigate(usersPath, { replace: true });
    } catch {
      setSaveError("Brugeren kunne ikke gemmes.");
    } finally {
      setSaving(false);
    }
  }

  async function resetPassword(event) {
    event.preventDefault();
    if (busy) return;

    setResetError("");
    setResetSuccess("");

    if (!newPassword.trim()) {
      setResetError("Indtast en ny adgangskode.");
      return;
    }

    setResettingPassword(true);

    try {
      await facade.fetchFromServer(`${userEndpoint}/password`, {
        method: "PATCH",
        body: { newPassword },
      });

      setNewPassword("");
      setShowPassword(false);
      setResetSuccess("Adgangskoden er nulstillet.");
    } catch {
      setResetError("Adgangskoden kunne ikke nulstilles.");
    } finally {
      setResettingPassword(false);
    }
  }

  return (
    <section className={`container py-4 ${styles.page}`}>
      <Link to={usersPath} className="btn btn-outline-secondary mb-3">
        ← Tilbage til brugere
      </Link>

      <h1 className="mb-4">Rediger brugerprofil</h1>

      <ErrorBanner errorMessage={loadError} />
      {!profile && !loadError && <p role="status">Henter bruger…</p>}

      {profile && (
        <div className="mx-auto col-md-8 col-lg-6">
          <ProfileForm
            profile={profile}
            onChange={updateField}
            onSubmit={saveProfile}
            onCancel={() => navigate(usersPath)}
            busy={busy}
            saving={saving}
            saveError={saveError}
          />

          <form onSubmit={resetPassword} className="mt-4 border-top pt-4">
            <label htmlFor="edit-password" className="form-label">
              Ny adgangskode
            </label>

            <div className="input-group mb-3">
              <input
                id="edit-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className="form-control"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  setResetError("");
                  setResetSuccess("");
                }}
                disabled={busy}
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                aria-controls="edit-password"
                onClick={() => setShowPassword((visible) => !visible)}
                disabled={busy}
              >
                {showPassword ? "Skjul adgangskode" : "Vis adgangskode"}
              </button>
            </div>

            <ErrorBanner errorMessage={resetError} />

            {resetSuccess && (
              <p className="text-success" role="status">
                {resetSuccess}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-outline-secondary"
              disabled={busy}
            >
              {resettingPassword ? "Nulstiller…" : "Nulstil adgangskode"}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

function ProfileForm({
  profile,
  onChange,
  onSubmit,
  onCancel,
  busy,
  saving,
  saveError,
}) {
  return (
    <form onSubmit={onSubmit}>
      <div className="mb-3">
        <label htmlFor="edit-navn" className="form-label">
          Navn
        </label>
        <input
          id="edit-navn"
          name="navn"
          className="form-control"
          value={profile.navn}
          onChange={onChange}
          disabled={busy}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="edit-email" className="form-label">
          E-mail
        </label>
        <input
          id="edit-email"
          name="email"
          type="email"
          className="form-control"
          value={profile.email}
          onChange={onChange}
          disabled={busy}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="edit-telefon" className="form-label">
          Telefon
        </label>
        <input
          id="edit-telefon"
          name="telefon"
          type="tel"
          className="form-control"
          value={profile.telefon}
          onChange={onChange}
          disabled={busy}
        />
      </div>

      <ErrorBanner errorMessage={saveError} />

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-success" disabled={busy}>
          {saving ? "Gemmer…" : "Gem"}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onCancel}
          disabled={busy}
        >
          Annuller
        </button>
      </div>
    </form>
  );
}
// loadProfile() henter brugerens oplysninger fra API'et.
// saveProfile() gemmer ændringer i brugerens profil.
// resetPassword() gemmer en ny adgangskode til brugeren.
///return (...)=bestemmer hvad visses
