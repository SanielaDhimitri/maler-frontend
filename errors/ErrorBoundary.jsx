import { Component } from "react";

// ErrorBoundary klasse der arver fra Reacts Component-klasse.
export default class ErrorBoundary extends Component {
  // Ved start er der ikke fanget nogen fejl.
  state = { hasError: false };

  // React kalder metoden, når en komponent giver en fejl.
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  // Logger fejlen og viser, hvilke komponenter der var involveret.
  componentDidCatch(error, info) {
    console.error("Fejl under rendering:", error, info.componentStack);
  }
// metod af K, der viser svar i skærmen gennem react
  render() {
    // Vis en besked og et link til forsiden, hvis der er fanget en fejl.
    if (this.state.hasError) {
      return (
        <section className="container py-4">
          <h1>Der opstod en fejl</h1>
          <a href="/" className="btn btn-outline-secondary">
            Tilbage til forsiden
          </a>
        </section>
      );
    }

    // Vis <App /> fra main.jsx, når alt fungerer.
    return this.props.children;
  }
}
//Når hasError er false, viser den <App />.
//Når hasError er true, viser den beskeden “Der opstod en fejl