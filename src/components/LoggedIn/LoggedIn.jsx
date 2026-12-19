import { useEffect, useState } from "react";
import { fetchFromServer } from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";

export default function LoggedIn({ loggedIn, token }) {
  return loggedIn && token ? <ProfileName token={token} /> : null;
}

function ProfileName({ token }) {
  const [name, setName] = useState("Min profil");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadProfile() {
      try {
        const user = await fetchFromServer("/users/me", {
          signal,
          jwt: token,
        });

        if (!signal.aborted) {
          setName(user?.navn || "Min profil");
        }
      } catch (error) {
        if (!signal.aborted) {
          console.error("Kunne ikke hente brugerens navn:", error);
        }
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, [token]);

  return <span>{name}</span>;
}


function ProfileNameView({ name, error }) {
  return (
    <div>
      <ErrorBanner errorMessage={error} />

      {name === null && !error && (
        <p className="mb-0" role="status">
          Indlæser profil…
        </p>
      )}

      {name !== null && <p className="mb-0 fw-semibold">{name}</p>}
    </div>
  );
}
