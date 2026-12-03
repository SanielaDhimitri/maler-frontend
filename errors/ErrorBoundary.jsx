import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Fejl under rendering:", error, info.componentStack);
  }

  render() {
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

    return this.props.children;
  }
}