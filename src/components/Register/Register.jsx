import { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import styles from './Register.module.css';

function capitalizeFirstLetter(text) {
  return text.replace(
    /^(\s*)(\p{L})/u,
    (_, spaces, letter) => spaces + letter.toLocaleUpperCase('da-DK')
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
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  async function handleRegister(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    const fornavn = capitalizeFirstLetter(data.fornavn.trim());
    const efternavn = capitalizeFirstLetter(data.efternavn.trim());

    if (!fornavn || !efternavn) {
      setMessage('Du skal skrive både fornavn og efternavn.');
      return;
    }

    // Backend modtager fornavn og efternavn samlet i feltet "navn".
    data.navn = `${fornavn} ${efternavn}`;
    data.adresse = capitalizeFirstLetter(data.adresse.trim());
    delete data.fornavn;
    delete data.efternavn;

    setMessage('');
    setIsSubmitting(true);

    try {
      const response = await fetch(
        'https://api.dhmalerogbyggeservice.dk/api/auth/register',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        setMessage(error?.message || 'Kontoen kunne ikke oprettes.');
        return;
      }

      form.reset();
      setEmailError('');
      setPhoneError('');
      setShowPassword(false);
      setMessage('Din konto er oprettet. Du kan nu logge ind.');
    } catch {
      setMessage('Der kunne ikke oprettes forbindelse. Prøv igen.');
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
              <td><label htmlFor="fornavn">Fornavn</label></td>
              <td>
                <input
                  id="fornavn"
                  name="fornavn"
                  type="text"
                  autoComplete="given-name"
                  onChange={handleCapitalization}
                  required
                />
              </td>
            </tr>

            <tr>
              <td><label htmlFor="efternavn">Efternavn</label></td>
              <td>
                <input
                  id="efternavn"
                  name="efternavn"
                  type="text"
                  autoComplete="family-name"
                  onChange={handleCapitalization}
                  required
                />
              </td>
            </tr>

            <tr>
              <td><label htmlFor="email">E-mail</label></td>
              <td>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'register-email-error' : undefined}
                  onChange={() => setEmailError('')}
                  onInvalid={(event) => {
                    event.preventDefault();
                    setEmailError(
                      event.currentTarget.validity.valueMissing
                        ? 'Indtast din e-mailadresse.'
                        : 'Ugyldig e-mailadresse. Husk @.'
                    );
                  }}
                />
                {emailError && (
                  <span id="register-email-error" className={styles.fieldError} role="alert">
                    {emailError}
                  </span>
                )}
              </td>
            </tr>

            <tr>
              <td><label htmlFor="password">Adgangskode</label></td>
              <td>
                <div className={styles.passwordField}>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Skjul adgangskode' : 'Vis adgangskode'}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword
                      ? <FaEyeSlash aria-hidden="true" />
                      : <FaEye aria-hidden="true" />}
                  </button>
                </div>
              </td>
            </tr>

            <tr>
              <td><label htmlFor="telefon">Telefon</label></td>
              <td>
                <input
                  id="telefon"
                  name="telefon"
                  type="tel"
                  autoComplete="tel"
                  inputMode="numeric"
                  pattern="[0-9]+"
                  aria-invalid={Boolean(phoneError)}
                  aria-describedby={phoneError ? 'register-phone-error' : undefined}
                  onChange={() => setPhoneError('')}
                  onInvalid={(event) => {
                    event.preventDefault();
                    setPhoneError('Telefonnummeret må kun indeholde tal.');
                  }}
                />
                {phoneError && (
                  <span id="register-phone-error" className={styles.fieldError} role="alert">
                    {phoneError}
                  </span>
                )}
              </td>
            </tr>

            <tr>
              <td><label htmlFor="adresse">Adresse</label></td>
              <td>
                <input
                  id="adresse"
                  name="adresse"
                  autoComplete="street-address"
                  onChange={handleCapitalization}
                />
              </td>
            </tr>
          </tbody>
        </table>

        <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
          {isSubmitting ? 'Opretter konto…' : 'Opret konto'}
        </button>

        <p role="status">{message}</p>
      </form>
    </main>
  );
}