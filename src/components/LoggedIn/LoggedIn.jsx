import { useEffect, useState } from "react";
import { fetchFromServer } from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";

export default function LoggedIn({ loggedIn }) {
  return loggedIn ? <ProfileName /> : null;
}

function ProfileName() {
  const [name, setName] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadProfile() {
      try {
        const user = await fetchFromServer("/users/me", { signal });

        if (!signal.aborted) {
          setName(user?.navn || "Min profil");
        }
      } catch {
        if (!signal.aborted) {
          setError("Profilen kunne ikke hentes.");
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, []);

  return <ProfileNameView name={name} error={error} />;
}

function ProfileNameView({ name, error }) {
  return (
    <div>
      <ErrorBanner errorMessage={error} />

      {name === null && !error && (
        <p className="mb-0" role="status">Indlæser profil…</p>
      )}

      {name !== null && <p className="mb-0 fw-semibold">{name}</p>}
    </div>
  );
}