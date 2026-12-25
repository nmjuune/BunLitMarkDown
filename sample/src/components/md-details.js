import { LitElement, html, css } from 'lit';
import '@shoelace-style/shoelace/dist/components/details/details.js';

class MdDetails extends LitElement {
  static properties = {
    summary: { type: String },
    open: { type: Boolean },
  };

  static styles = css`
    :host {
      display: block;
      margin-block: var(--size-4);
    }
    sl-details::part(base) {
      background: var(--surface-1);
      border-color: var(--surface-3);
      border-radius: var(--radius-3);
    }
    sl-details::part(summary) {
      font-weight: var(--font-weight-7);
      color: var(--text-1);
    }
  `;

  render() {
    return html`
      <sl-details summary=${this.summary || '詳細を表示'} ?open=${this.open}>
        <slot></slot>
      </sl-details>
    `;
  }
}

customElements.define('md-details', MdDetails);
