import styles from "./HomePage.module.css";
import { useNavigate } from "react-router-dom";

function Hero() {
  return (
    <section className={styles.hero}>
      <p>Malerarbejde og renovering</p>
      <h1>Skal vi hjælpe med dit næste projekt?</h1>
    </section>
  );
}

function HowItWorks({ steps }) {
  const navigate = useNavigate();

  return (
    <section className={styles.section}>
      <div className={styles.offerContainer}>
        <button
          type="button"
          className={styles.offerButton}
          onClick={() => navigate("/tilbud")}
        >
          Få et tilbud →
        </button>
      </div>

      <h2>Sådan får du et tilbud</h2>

      <p className={styles.intro}>
     Fortæl os om dit projekt – så hjælper vi dig godt i gang med et uforpligtende tilbud.
      </p>

      <ol className={styles.steps}>
        {steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <p>{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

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
      <Hero />
      <HowItWorks steps={steps} />
    </div>
  );
}