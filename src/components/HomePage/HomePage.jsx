import { Link, useLocation } from "react-router-dom";
import styles from "./HomePage.module.css";

const steps = [
  {
    title: "Beskriv din opgave",
    description: "Fortæl os, hvad du skal have lavet.",
  },
  {
    title: "Vi gennemgår din forespørgsel",
    description: "Vi kontakter dig, hvis vi har brug for flere oplysninger.",
  },
  {
    title: "Du modtager et tilbud",
    description: "Du får dit tilbud på e-mail.",
  },
];

export default function HomePage() {
  return (
    <div className={styles.homePage}>
      <Hero
        subtitle="Malerarbejde og renovering"
        title="Skal vi hjælpe med dit næste projekt?"
      />
      <HowItWorks steps={steps} />
    </div>
  );
}

function Hero({ subtitle, title }) {
  return (
    <section className={styles.hero}>
      <p>{subtitle}</p>
      <h1>{title}</h1>
    </section>
  );
}

function HowItWorks({ steps }) {
  const { search } = useLocation();

  // Test kun ErrorBoundary under lokal udvikling.
  if (
    import.meta.env.DEV &&
    new URLSearchParams(search).get("testErrorBoundary") === "1"
  ) {
    throw new Error("Test af ErrorBoundary");
  }

  return (
    <section className={styles.section}>
      <div className={`${styles.offerContainer} d-flex justify-content-center`}>
        <Link
          to="/tilbud"
          className={`${styles.offerButton} d-inline-flex align-items-center gap-2 text-decoration-none`}
        >
          Få et tilbud <span aria-hidden="true">→</span>
        </Link>
      </div>

      <h2>Sådan får du et tilbud</h2>

      <p className={styles.intro}>
        Fortæl os om dit projekt – så hjælper vi dig godt i gang med et
        uforpligtende tilbud.
      </p>

      <ol className={styles.steps}>
        {steps.map(({ title, description }) => (
          <li key={title}>
            <strong>{title}</strong>
            <p>{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
