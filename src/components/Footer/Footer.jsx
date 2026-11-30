import styles from './Footer.module.css';
import { FaFacebook, FaInstagram, FaLinkedin } from 'react-icons/fa';


export default function Footer() {

  return (
    <footer className={styles.footer}>
      <div className={styles.title}>
        <h2>Maler & Håndværk</h2>
        <p>Nye farver. Godt håndværk.</p>
      </div>

      <div className={styles.details}>
        <section>
          <h3>Kontakt</h3>
          <a href="tel:+4527822320">☎ +45 27 82 23 20</a>
          <a href="mailto:kontakt@dhmalerogbyggeservice.dk">
            ✉ kontakt@dhmalerogbyggeservice.dk
          </a>
        </section>

<section className={styles.social}>
  <h3>Følg os</h3>

<a href="https://www.facebook.com/sanieladhimitri" target="_blank" rel="noopener noreferrer">
  <FaFacebook aria-hidden="true" /> Facebook
</a>

<a href="https://www.instagram.com/sanieladhimitri/" target="_blank" rel="noopener noreferrer">
  <FaInstagram aria-hidden="true" /> Instagram
</a>

<a
  href="https://www.linkedin.com/in/saniela-dhimitri-2a461123a/"
  target="_blank"
  rel="noopener noreferrer"
>
  <FaLinkedin aria-hidden="true" /> LinkedIn
</a>
</section>
      </div>
    </footer>
  );
}