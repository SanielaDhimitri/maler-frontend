import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";
import styles from "./Footer.module.css";

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/sanieladhimitri",
    Icon: FaFacebook,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/sanieladhimitri/",
    Icon: FaInstagram,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/saniela-dhimitri-2a461123a/",
    Icon: FaLinkedin,
  },
];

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

        <SocialLinks links={socialLinks} />
      </div>
    </footer>
  );
}

function SocialLinks({ links }) {
  return (
    <section
      className={`${styles.social} d-flex flex-column align-items-start gap-2`}
    >
      <h3>Følg os</h3>

      {links.map(({ label, href, Icon }) => (
        <a
          key={href}
          href={href}
          className="d-inline-flex align-items-center gap-2"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </a>
      ))}
    </section>
  );
}
