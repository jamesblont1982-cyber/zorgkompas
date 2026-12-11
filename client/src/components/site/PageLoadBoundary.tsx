import React, { Component, type ReactNode } from "react";
import { Header } from "./Shell";

export class PageLoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <>
        <Header />
        <main id="main-content" className="route-loading" role="alert">
          <h1>Deze pagina kon niet worden geladen.</h1>
          <p>Controleer uw verbinding en laad de pagina opnieuw.</p>
          <button type="button" className="button" onClick={() => window.location.reload()}>
            Pagina opnieuw laden
          </button>
        </main>
      </>
    );
  }
}
