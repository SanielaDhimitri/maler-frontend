import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./Login.module.css";

export default function Login({ login }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
///valider
    const errors = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
        ? ""
        : "Indtast en gyldig e-mailadresse.",
      password: password ? "" : "Indtast din adgangskode.",
    };

    setMessage("");
    setFieldErrors(errors);
    if (errors.email || errors.password) return;

    setIsSubmitting(true);

    try {
      await login(trimmedEmail, password);

      const roles = facade.getUserRoles();
      setEmail("");
      setPassword("");

      const destination = roles.includes("ADMIN") ? "/admin" : "/medlem";
      navigate(destination, { replace: true });
    } catch (error) {
      if (error?.status === 401) {
        setFieldErrors({
          email: "",
          password: "Forkert e-mail eller adgangskode.",
        });
      } else {
        setMessage("Login mislykkedes. Prøv igen.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <h1>Log ind</h1>

      <LoginForm
        email={email}
        password={password}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={handleLogin}
        fieldErrors={fieldErrors}
        message={message}
        isSubmitting={isSubmitting}
      />
    </main>
  );
}

function LoginForm({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  fieldErrors,
  message,
  isSubmitting,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="mb-3">
        <label htmlFor="login-email">E-mail</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          className="form-control"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
          required
        />

        {fieldErrors.email && (
          <p id="login-email-error" className={styles.fieldError} role="alert">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div className={styles.passwordGroup}>
        <label htmlFor="login-password">Adgangskode</label>

        <div className={styles.passwordField}>
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="form-control"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "login-password-error" : undefined
            }
            required
          />

          <button
            type="button"
            className={styles.eyeButton}
            aria-label={showPassword ? "Skjul adgangskode" : "Vis adgangskode"}
            aria-controls="login-password"
            disabled={isSubmitting}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? (
              <FaEyeSlash aria-hidden="true" />
            ) : (
              <FaEye aria-hidden="true" />
            )}
          </button>
        </div>

        {fieldErrors.password && (
          <p
            id="login-password-error"
            className={styles.fieldError}
            role="alert"
          >
            {fieldErrors.password}
          </p>
        )}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Logger ind…" : "Log ind"}
      </button>

      <ErrorBanner errorMessage={message} />
    </form>
  );
}
