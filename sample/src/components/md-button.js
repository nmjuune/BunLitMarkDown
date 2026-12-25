import { LitElement, html } from 'lit';
import '@shoelace-style/shoelace/dist/components/button/button.js';

class MdButton extends LitElement {
  static properties = {
    variant: { type: String },
    copy: { type: String },
    href: { type: String },
    copied: { type: Boolean },
  };

  constructor() {
    super();
    this.variant = 'default';
    this.copy = '';
    this.href = '';
    this.copied = false;
  }

  async _handleClick() {
    if (this.copy) {
      await navigator.clipboard.writeText(this.copy);
      this.copied = true;
      setTimeout(() => (this.copied = false), 2000);
    } else if (this.href) {
      window.open(this.href, '_blank', 'noopener,noreferrer');
    }
  }

  render() {
    return html`
      <sl-button
        variant=${this.copied ? 'success' : this.variant}
        size="medium"
        @click=${this._handleClick}
      >
        ${this.copied ? '✅ コピーしました！' : html`<slot></slot>`}
      </sl-button>
    `;
  }
}

customElements.define('md-button', MdButton);
