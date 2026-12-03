import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./AdminServices.module.css";

const servicesEndpoint = "/services";

// URL til lokal test med JSON Server.
// const servicesUrl = "http://localhost:4000/services";

export default function AdminServices() {
  const navigate = useNavigate();
  const token = facade.getToken();
  const isAdmin = Boolean(token) && facade.getUserRoles().includes("ADMIN");

  const [services, setServices] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const editorFormRef = useRef(null);
  const isEditorOpen = isAdmin && editor !== null;

  useEffect(() => {
    if (isEditorOpen) {
      editorFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [isEditorOpen]);

  useEffect(() => {
    if (!isAdmin) return;

    const controller = new AbortController();
    const { signal } = controller;

    setLoadError("");

    async function loadServices() {
      try {
        // Hent ydelser fra Java-backenden.
        const data = await facade.fetchFromServer(servicesEndpoint, {
          includeAuth: false,
          signal,
        });

        // Alternativ til lokal test med JSON Server.
        // Kommentér kaldet ovenfor ud, og brug koden herunder.
        // const response = await fetch(servicesUrl, { signal });
        // if (!response.ok) {
        //   throw new Error("Ydelserne kunne ikke hentes.");
        // }
        // const data = await response.json();

        if (!signal.aborted) {
          setServices(data);
        }
      } catch {
        if (!signal.aborted) {
          setLoadError("Ydelserne kunne ikke hentes.");
        }
      }
    }

    loadServices();
    return () => controller.abort();
  }, [isAdmin, reloadCount]);

  function openEditor(service) {
    setActionError("");
    setEditor(service ?? { id: null, navn: "", beskrivelse: "" });
  }

  function closeEditor() {
    setEditor(null);
    setActionError("");
  }

  async function saveService(event) {
    event.preventDefault();
    if (!isAdmin || busy || !editor) return;

    const navn = (editor.navn ?? "").trim();
    const beskrivelse = (editor.beskrivelse ?? "").trim();

    if (!navn) {
      setActionError("Indtast et navn på ydelsen.");
      return;
    }

    const editing = editor.id != null;
    const endpoint = editing
      ? `${servicesEndpoint}/${encodeURIComponent(editor.id)}`
      : servicesEndpoint;
    const method = editing ? "PUT" : "POST";
    const body = { navn, beskrivelse };

    setBusy(true);
    setActionError("");

    try {
      // Gem ydelsen i Java-backenden med administratorens token.
      await facade.fetchFromServer(endpoint, { method, body });

      // Alternativ til lokal test med JSON Server.
      // Kommentér kaldet ovenfor ud, og brug koden herunder.
      // const url = editing
      //   ? `${servicesUrl}/${encodeURIComponent(editor.id)}`
      //   : servicesUrl;
      // const response = await fetch(url, {
      //   method,
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(body),
      // });
      // if (!response.ok) {
      //   throw new Error("Ydelsen kunne ikke gemmes.");
      // }

      closeEditor();
      setReloadCount((count) => count + 1);
    } catch {
      setActionError("Ydelsen kunne ikke gemmes.");
    } finally {
      setBusy(false);
    }
  }

  if (!token) return <Navigate to="/login" replace />;

  if (!isAdmin) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return (
    <section className={styles.adminPage}>
      <Link className={styles.backLink} to="/admin">
        ← Tilbage til admin
      </Link>

      <h1>Administrer ydelser</h1>

      <button
        type="button"
        className={styles.offerButton}
        onClick={() => openEditor()}
        disabled={busy || isEditorOpen}
      >
        Tilføj ydelse
      </button>

      {editor && (
        <form ref={editorFormRef} onSubmit={saveService}>
          <h2>{editor.id == null ? "Ny ydelse" : "Rediger ydelse"}</h2>

          <label>
            Navn
            <input
              required
              value={editor.navn ?? ""}
              disabled={busy}
              onChange={(event) =>
                setEditor({ ...editor, navn: event.target.value })
              }
            />
          </label>

          <label>
            Beskrivelse
            <textarea
              value={editor.beskrivelse ?? ""}
              disabled={busy}
              onChange={(event) =>
                setEditor({ ...editor, beskrivelse: event.target.value })
              }
            />
          </label>

          <ErrorBanner errorMessage={actionError} />

          <button type="submit" disabled={busy}>
            {busy ? "Gemmer…" : "Gem"}
          </button>
          <button type="button" disabled={busy} onClick={closeEditor}>
            Annuller
          </button>
        </form>
      )}

      <ErrorBanner errorMessage={loadError} />
      {!loadError && services === null && <p>Henter ydelser…</p>}
      {services?.length === 0 && <p>Der er ingen ydelser endnu.</p>}

      {services?.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Nr.</th>
              <th scope="col">Ydelse</th>
              <th scope="col">Beskrivelse</th>
              <th scope="col">Handling</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service, index) => (
              <tr key={service.id}>
                <td>{index + 1}</td>
                <td>{service.navn}</td>
                <td>{service.beskrivelse}</td>
                <td>
                  <button
                    type="button"
                    disabled={busy || isEditorOpen}
                    onClick={() => openEditor(service)}
                  >
                    Rediger
                  </button>
                  <button
                    type="button"
                    className={styles.deleteButton}
                    disabled={busy || isEditorOpen}
                    onClick={() =>
                      navigate(`/admin/ydelser/${encodeURIComponent(service.id)}/slet`)
                    }
                  >
                    Slet
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}