import styles from "./Login.module.css";
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate, useOutletContext } from "react-router-dom";
import facade from "../../apiFacade";

export default function Login() {
  const [fieldErrors, setFieldErrors] = useState({
  email: '',
  password: '',
});
  const { handleLoginSuccess } = useOutletContext();

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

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
    await facade.login(email, password);
    handleLoginSuccess();

    const roles = facade.getUserRoles();
    form.reset();
    setShowPassword(false);

    const destination = roles.includes("ADMIN") ? "/admin" : "/medlem";
    navigate(destination, { replace: true });
  } catch (error) {
    if (error.message?.includes("(401)")) {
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

      <form onSubmit={handleLogin}>
        <p>
          <label>
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="username"
              required
            />
          </label>
        </p>

        <div className={styles.passwordGroup}>
          <label htmlFor="login-password">Adgangskode</label>

          <div className={styles.passwordField}>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
            />
{fieldErrors.password && (
  <p className={styles.fieldError} role="alert">{fieldErrors.password}</p>
)}
            <button
              type="button"
              className={styles.eyeButton}
              aria-label={showPassword ? "Skjul adgangskode" : "Vis adgangskode"}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? (
                <FaEyeSlash aria-hidden="true" />
              ) : (
                <FaEye aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logger ind…" : "Log ind"}
        </button>

        {message && <p role="alert">{message}</p>}
      </form>
    </main>
  );
}