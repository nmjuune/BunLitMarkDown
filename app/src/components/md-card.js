import { LitElement, html, css } from 'lit';

class MdCard extends LitElement {
  static properties = {
    url: { type: String },
    desc: { type: String },
  };

  static styles = css`
    :host {
      display: block;
      margin-block: var(--size-4);
    }
    a {
      display: flex;
      flex-direction: column;
      gap: var(--size-1);
      padding: var(--size-3) var(--size-4);
      background: var(--surface-2);
      border: 1px solid var(--surface-3);
      border-radius: var(--radius-3);
      text-decoration: none;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    a:hover {
      border-color: var(--indigo-5);
      transform: translateY(-1px);
    }
    .card-title {
      font-weight: var(--font-weight-7);
      color: var(--text-1);
      font-size: var(--font-size-2);
    }
    .card-desc {
      color: var(--text-2);
      font-size: var(--font-size-1);
    }
    .card-url {
      color: var(--indigo-5);
      font-family: var(--font-mono);
      font-size: var(--font-size-0);
    }
  `;

  render() {
    return html`
      <a href=${this.url} target="_blank" rel="noopener noreferrer">
        <span class="card-title">🔗 <slot></slot></span>
        ${this.desc ? html`<span class="card-desc">${this.desc}</span>` : ''}
        <span class="card-url">${this.url}</span>
      </a>
    `;
  }
}

customElements.define('md-card', MdCard);
