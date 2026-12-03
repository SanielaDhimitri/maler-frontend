import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.title}>
        <h2>Maler & Håndværk</h2>
        <p>Nye farver. Godt håndværk.</p>
      </div>

      <div className={styles.details}>
        <section className="d-flex flex-column align-items-start gap-2">
          <h3>Kontakt</h3>

          <a
            href="tel:+4527822320"
            className="d-inline-flex align-items-center gap-2"
          >
            <span aria-hidden="true">☎</span>
            <span>+45 27 82 23 20</span>
          </a>

          <a
            href="mailto:kontakt@dhmalerogbyggeservice.dk"
            className="d-inline-flex align-items-center gap-2"
          >
            <span aria-hidden="true">✉</span>
            <span className="text-break">kontakt@dhmalerogbyggeservice.dk</span>
          </a>
        </section>

        <section className={`${styles.social} d-flex flex-column align-items-start gap-2`}>
          <h3>Følg os</h3>

          <a
            href="https://www.facebook.com/sanieladhimitri"
            className="d-inline-flex align-items-center gap-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaFacebook aria-hidden="true" />
            <span>Facebook</span>
          </a>

          <a
            href="https://www.instagram.com/sanieladhimitri/"
            className="d-inline-flex align-items-center gap-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaInstagram aria-hidden="true" />
            <span>Instagram</span>
          </a>

          <a
            href="https://www.linkedin.com/in/saniela-dhimitri-2a461123a/"
            className="d-inline-flex align-items-center gap-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaLinkedin aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
        </section>
      </div>
    </footer>
  );
}