import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { fetchFromServer } from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./Register.module.css";

function capitalizeFirstLetter(text) {
  return text.replace(
    /^(\s*)(\p{L})/u,
    (_, spaces, letter) => spaces + letter.toLocaleUpperCase("da-DK"),
  );
}

function handleCapitalization(event) {
  const input = event.currentTarget;
  const text = capitalizeFirstLetter(input.value);

  if (text !== input.value) {
    input.value = text;
  }
}

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  async function handleRegister(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setMessage("");
    setSuccessMessage("");

    const form = event.currentTarget;
    const fields = new FormData(form);
    const fornavn = capitalizeFirstLetter(String(fields.get("fornavn")).trim());
    const efternavn = capitalizeFirstLetter(String(fields.get("efternavn")).trim());

    if (!fornavn || !efternavn) {
      setMessage("Du skal skrive både fornavn og efternavn.");
      return;
    }

    // Backenden modtager fornavn og efternavn samlet i feltet "navn".
    const body = {
      navn: `${fornavn} ${efternavn}`,
      email: String(fields.get("email")).trim(),
      password: String(fields.get("password")),
      telefon: String(fields.get("telefon")).trim(),
      adresse: capitalizeFirstLetter(String(fields.get("adresse")).trim()),
    };

    setIsSubmitting(true);

    try {
      await fetchFromServer("/auth/register", {
        method: "POST",
        includeAuth: false,
        body,
      });

      form.reset();
      setEmailError("");
      setPhoneError("");
      setShowPassword(false);
      setSuccessMessage("Din konto er oprettet. Du kan nu logge ind.");
    } catch (error) {
      if (error?.status === 409) {
        setMessage("Der findes allerede en konto med den e-mailadresse.");
      } else if (error instanceof TypeError) {
        setMessage("Der kunne ikke oprettes forbindelse. Prøv igen.");
      } else {
        setMessage("Kontoen kunne ikke oprettes. Kontrollér dine oplysninger.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main>
      <form onSubmit={handleRegister}>
        <table className={styles.table} role="presentation">
          <thead>
            <tr>
              <td colSpan={2}><h1>Opret konto</h1></td>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td><label htmlFor="register-first-name">Fornavn</label></td>
              <td>
                <input
                  id="register-first-name"
                  name="fornavn"
                  type="text"
                  autoComplete="given-name"
                  onChange={handleCapitalization}
                  disabled={isSubmitting}
                  required
                />
              </td>
            </tr>

            <tr>
              <td><label htmlFor="register-last-name">Efternavn</label></td>
              <td>
                <input
                  id="register-last-name"
                  name="efternavn"
                  type="text"
                  autoComplete="family-name"
                  onChange={handleCapitalization}
                  disabled={isSubmitting}
                  required
                />
              </td>
            </tr>

            <tr>
              <td><label htmlFor="register-email">E-mail</label></td>
              <td>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  disabled={isSubmitting}
                  required
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "register-email-error" : undefined}
                  onChange={() => setEmailError("")}
                  onInvalid={(event) => {
                    event.preventDefault();
                    setEmailError(
                      event.currentTarget.validity.valueMissing
                        ? "Indtast din e-mailadresse."
                        : "Ugyldig e-mailadresse. Husk @.",
                    );
                  }}
                />
                {emailError && (
                  <span
                    id="register-email-error"
                    className={styles.fieldError}
                    role="alert"
                  >
                    {emailError}
                  </span>
                )}
              </td>
            </tr>

            <tr>
              <td><label htmlFor="register-password">Adgangskode</label></td>
              <td>
                <div className={styles.passwordField}>
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={isSubmitting}
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Skjul adgangskode" : "Vis adgangskode"}
                    aria-controls="register-password"
                    onClick={() => setShowPassword((visible) => !visible)}
                    disabled={isSubmitting}
                  >
                    {showPassword
                      ? <FaEyeSlash aria-hidden="true" />
                      : <FaEye aria-hidden="true" />}
                  </button>
                </div>
              </td>
            </tr>

            <tr>
              <td><label htmlFor="register-phone">Telefon</label></td>
              <td>
                <input
                  id="register-phone"
                  name="telefon"
                  type="tel"
                  autoComplete="tel"
                  inputMode="numeric"
                  pattern="[0-9]+"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(phoneError)}
                  aria-describedby={phoneError ? "register-phone-error" : undefined}
                  onChange={() => setPhoneError("")}
                  onInvalid={(event) => {
                    event.preventDefault();
                    setPhoneError("Telefonnummeret må kun indeholde tal.");
                  }}
                />
                {phoneError && (
                  <span
                    id="register-phone-error"
                    className={styles.fieldError}
                    role="alert"
                  >
                    {phoneError}
                  </span>
                )}
              </td>
            </tr>

            <tr>
              <td><label htmlFor="register-address">Adresse</label></td>
              <td>
                <input
                  id="register-address"
                  name="adresse"
                  type="text"
                  autoComplete="street-address"
                  onChange={handleCapitalization}
                  disabled={isSubmitting}
                />
              </td>
            </tr>
          </tbody>
        </table>

        <button
          type="submit"
          className={styles.submitButton}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Opretter konto…" : "Opret konto"}
        </button>

        <ErrorBanner errorMessage={message} />
        {successMessage && (
          <p className="alert alert-success mt-3 mb-0" role="status">
            {successMessage}
          </p>
        )}
      </form>
    </main>
  );
}