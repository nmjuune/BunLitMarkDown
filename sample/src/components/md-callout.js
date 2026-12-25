import { LitElement, html, css } from 'lit';

class MdCallout extends LitElement {
  static properties = {
    type: { type: String },
    title: { type: String },
  };

  static styles = css`
    :host {
      display: block;
      margin-block: var(--size-4);
      padding: var(--size-3) var(--size-4);
      border-left: 4px solid var(--accent-color, var(--blue-6));
      background: var(--surface-2);
      border-radius: 0 var(--radius-2) var(--radius-2) 0;
    }
    :host([type="tip"]) {
      --accent-color: var(--teal-6);
    }
    :host([type="warning"]) {
      --accent-color: var(--orange-6);
    }
    .callout-title {
      font-weight: var(--font-weight-7);
      margin-bottom: var(--size-1);
      color: var(--accent-color);
    }
  `;

  render() {
    const icon = this.type === 'warning' ? '⚠️' : this.type === 'tip' ? '💡' : 'ℹ️';
    return html`
      ${this.title ? html`<div class="callout-title">${icon} ${this.title}</div>` : ''}
      <div><slot></slot></div>
    `;
  }
}

customElements.define('md-callout', MdCallout);
