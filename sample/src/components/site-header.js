import { LitElement, html, css } from 'lit';
import './theme-toggle.js';

class SiteHeader extends LitElement {
  static styles = css`
    header {
      background: var(--surface-1);
      border-bottom: 1px solid var(--surface-3);
      padding: var(--size-3) var(--size-6);
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 10;
    }
    a.brand {
      text-decoration: none;
      font-weight: var(--font-weight-8);
      font-size: var(--font-size-3);
      color: var(--indigo-5);
      display: inline-flex;
      align-items: center;
      gap: var(--size-2);
    }
    a.brand:hover {
      opacity: 0.85;
    }
  `;

  render() {
    return html`
      <header>
        <a class="brand" href="./index.html">📚 Bun + Lit Stack Docs</a>
        <theme-toggle></theme-toggle>
      </header>
    `;
  }
}

customElements.define('site-header', SiteHeader);
