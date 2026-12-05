import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";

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

  function updateField(event) {
    const { name, value } = event.target;
    setEditor((current) => ({ ...current, [name]: value }));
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

  function openDeletePage(serviceId) {
    navigate(`/admin/ydelser/${encodeURIComponent(serviceId)}/slet`);
  }

  if (!token) return <Navigate to="/login" replace />;

  if (!isAdmin) {
    return <ErrorBanner errorMessage="Du har ikke adgang til denne side." />;
  }

  return (
    <main className="container py-4">
      <Link className="btn btn-outline-secondary mb-3" to="/admin">
        ← Tilbage til admin
      </Link>

      <h1 className="mb-4">Administrer ydelser</h1>

      <button
        type="button"
        className="btn btn-success mb-3"
        onClick={() => openEditor()}
        disabled={busy || isEditorOpen}
      >
        Tilføj ydelse
      </button>

      {editor && (
        <ServiceForm
          formRef={editorFormRef}
          editor={editor}
          busy={busy}
          actionError={actionError}
          onChange={updateField}
          onSubmit={saveService}
          onCancel={closeEditor}
        />
      )}

      <ErrorBanner errorMessage={loadError} />
      {!loadError && services === null && (
        <p role="status">Henter ydelser…</p>
      )}
      {services?.length === 0 && <p>Der er ingen ydelser endnu.</p>}

      {services?.length > 0 && (
        <ServicesTable
          services={services}
          disabled={busy || isEditorOpen}
          onEdit={openEditor}
          onDelete={openDeletePage}
        />
      )}
    </main>
  );
}

function ServiceForm({
  formRef,
  editor,
  busy,
  actionError,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <form
      ref={formRef}
      className="border rounded p-3 mb-4"
      onSubmit={onSubmit}
    >
      <h2 className="h5 mb-3">
        {editor.id == null ? "Ny ydelse" : "Rediger ydelse"}
      </h2>

      <div className="mb-3">
        <label htmlFor="service-name" className="form-label">
          Navn
        </label>
        <input
          id="service-name"
          name="navn"
          className="form-control"
          value={editor.navn ?? ""}
          onChange={onChange}
          disabled={busy}
          required
        />
      </div>

      <div className="mb-3">
        <label htmlFor="service-description" className="form-label">
          Beskrivelse
        </label>
        <textarea
          id="service-description"
          name="beskrivelse"
          className="form-control"
          value={editor.beskrivelse ?? ""}
          onChange={onChange}
          disabled={busy}
        />
      </div>

      <ErrorBanner errorMessage={actionError} />

      <div className="d-flex flex-wrap gap-2">
        <button type="submit" className="btn btn-success" disabled={busy}>
          {busy ? "Gemmer…" : "Gem"}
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

function ServicesTable({ services, disabled, onEdit, onDelete }) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover align-middle">
        <thead className="table-light">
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
              <th scope="row">{index + 1}</th>
              <td>{service.navn}</td>
              <td>{service.beskrivelse}</td>
              <td>
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={disabled}
                    onClick={() => onEdit(service)}
                  >
                    Rediger
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    disabled={disabled}
                    onClick={() => onDelete(service.id)}
                  >
                    Slet
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}