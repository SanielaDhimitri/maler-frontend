import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import facade, { fetchFromServer } from '../../apiFacade';
import styles from './AdminServices.module.css';

export default function AdminServices() {
  const navigate = useNavigate();
  const token = facade.getToken();
  const isAdmin = Boolean(token) && facade.getUserRoles().includes('ADMIN');

  const [services, setServices] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const editorFormRef = useRef(null);
  const isEditorOpen = isAdmin && editor !== null;

  useEffect(() => {
    if (isEditorOpen) {
      editorFormRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [isEditorOpen]);

  useEffect(() => {
    if (!isAdmin) return;

    const controller = new AbortController();
    setLoadError('');

    async function loadServices() {
      try {
        const data = await fetchFromServer('/services', {
          includeAuth: false,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) setServices(data);
      } catch {
        if (!controller.signal.aborted) {
          setLoadError('Ydelserne kunne ikke hentes.');
        }
      }
    }

    loadServices();
    return () => controller.abort();
  }, [isAdmin, reloadCount]);

  function openEditor(service) {
    setActionError('');
    setEditor(service ?? { id: null, navn: '', beskrivelse: '' });
  }

  function closeEditor() {
    setEditor(null);
    setActionError('');
  }

  async function saveService(event) {
    event.preventDefault();
    if (!isAdmin || busy || !editor) return;

    const navn = (editor.navn ?? '').trim();
    const beskrivelse = (editor.beskrivelse ?? '').trim();

    if (!navn) {
      setActionError('Indtast et navn på ydelsen.');
      return;
    }

    const editing = editor.id != null;
    setBusy(true);
    setActionError('');

    try {
      await fetchFromServer(
        editing ? `/services/${encodeURIComponent(editor.id)}` : '/services',
        {
          method: editing ? 'PUT' : 'POST',
          body: { navn, beskrivelse },
        }
      );

      closeEditor();
      setReloadCount((count) => count + 1);
    } catch (error) {
      setActionError(error.message || 'Ydelsen kunne ikke gemmes.');
    } finally {
      setBusy(false);
    }
  }

  if (!token) return <Navigate to="/login" replace />;

  if (!isAdmin) {
    return <p role="alert">Du har ikke adgang til denne side.</p>;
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
          <h2>{editor.id == null ? 'Ny ydelse' : 'Rediger ydelse'}</h2>

          <label>
            Navn
            <input
              required
              value={editor.navn ?? ''}
              disabled={busy}
              onChange={(event) =>
                setEditor({ ...editor, navn: event.target.value })
              }
            />
          </label>

          <label>
            Beskrivelse
            <textarea
              value={editor.beskrivelse ?? ''}
              disabled={busy}
              onChange={(event) =>
                setEditor({ ...editor, beskrivelse: event.target.value })
              }
            />
          </label>

          {actionError && <p role="alert">{actionError}</p>}

          <button type="submit" disabled={busy}>
            {busy ? 'Gemmer…' : 'Gem'}
          </button>
          <button type="button" disabled={busy} onClick={closeEditor}>
            Annuller
          </button>
        </form>
      )}

      {loadError && <p role="alert">{loadError}</p>}
      {!loadError && services === null && <p>Henter ydelser…</p>}
      {services?.length === 0 && <p>Der er ingen ydelser endnu.</p>}

      {services?.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Ydelse</th>
              <th scope="col">Beskrivelse</th>
              <th scope="col">Handling</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id}>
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