import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";

const usersPath = "/admin/brugere";

export default function AdminEditProfile() {
  const { userId } = useParams();

  if (!facade.getToken()) {
    return <Navigate to="/login" replace />;
  }

  if (!facade.getUserRoles().includes("ADMIN")) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return <EditProfileForm key={userId} userId={userId} />;
}

function EditProfileForm({ userId }) {
  const navigate = useNavigate();
  const userEndpoint = `/users/${encodeURIComponent(userId)}`;

  // URL til lokal test med JSON Server.
  // const userUrl = `http://localhost:4000${userEndpoint}`;

  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");

  const busy = saving || resettingPassword;

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        // Hent brugerprofilen fra Java-backenden.
        const user = await facade.fetchFromServer(userEndpoint, {
          signal: controller.signal,
        });

        // Alternativ til lokal test med JSON Server.
        // const response = await fetch(userUrl, { signal: controller.signal });
        // if (!response.ok) {
        //   throw new Error("Brugeren kunne ikke hentes.");
        // }
        // const user = await response.json();

        if (controller.signal.aborted) return;

        setProfile({
          navn: user.navn ?? "",
          email: user.email ?? "",
          telefon: user.telefon ?? "",
          adresse: user.adresse,
        });
      } catch {
        if (!controller.signal.aborted) {
          setLoadError("Brugeren kunne ikke hentes.");
        }
      }
    }

    loadProfile();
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
      // Gem profiloplysningerne i Java-backenden.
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
      // Java-backenden hasher og gemmer den nye adgangskode.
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
    <section className="container py-4">
      <Link to={usersPath} className="btn btn-outline-secondary mb-3">
        ← Tilbage til brugere
      </Link>

      <h1 className="mb-4">Rediger brugerprofil</h1>

      <ErrorBanner errorMessage={loadError} />
      {!profile && !loadError && <p role="status">Henter bruger…</p>}

      {profile && (
        <div className="mx-auto col-md-8 col-lg-6">
          <form onSubmit={saveProfile}>
            <div className="mb-3">
              <label htmlFor="edit-navn" className="form-label">Navn</label>
              <input
                id="edit-navn"
                name="navn"
                className="form-control"
                value={profile.navn}
                onChange={updateField}
                disabled={busy}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="edit-email" className="form-label">E-mail</label>
              <input
                id="edit-email"
                name="email"
                type="email"
                className="form-control"
                value={profile.email}
                onChange={updateField}
                disabled={busy}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="edit-telefon" className="form-label">Telefon</label>
              <input
                id="edit-telefon"
                name="telefon"
                type="tel"
                className="form-control"
                value={profile.telefon}
                onChange={updateField}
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
                onClick={() => navigate(usersPath)}
                disabled={busy}
              >
                Annuller
              </button>
            </div>
          </form>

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
              <p className="text-success" role="status">{resetSuccess}</p>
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