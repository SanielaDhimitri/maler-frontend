import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import facade from "../../apiFacade";
import ErrorBanner from "../../../errors/ErrorBanner.jsx";
import styles from "./Login.module.css";

export default function Login({ login }) {
  const navigate = useNavigate();

  const [fieldErrors, setFieldErrors] = useState({
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    const errors = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? ""
        : "Indtast en gyldig e-mailadresse.",
      password: password ? "" : "Indtast din adgangskode.",
    };

    setMessage("");
    setFieldErrors(errors);
    if (errors.email || errors.password) return;

    setIsSubmitting(true);

    try {
      await login(email, password);

      const roles = facade.getUserRoles();
      form.reset();
      setShowPassword(false);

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

      <form onSubmit={handleLogin} noValidate>
        <div className="mb-3">
          <label htmlFor="login-email">E-mail</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            className="form-control"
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
            <p id="login-password-error" className={styles.fieldError} role="alert">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logger ind…" : "Log ind"}
        </button>

        <ErrorBanner errorMessage={message} />
      </form>
    </main>
  );
}