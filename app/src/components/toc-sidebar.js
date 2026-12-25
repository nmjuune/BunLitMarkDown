// src/components/toc-sidebar.js
import { LitElement, html } from 'lit';

export class TocSidebar extends LitElement {
  createRenderRoot() {
    return this;
  }

  static properties = {
    items: { type: Array },
  };

  constructor() {
    super();
    this.items = [];
  }

  connectedCallback() {
    if (document.documentElement.dataset.prerendered === 'true') return;
    super.connectedCallback();
    const container = document.querySelector('.markdown-body') || document.querySelector('main') || document;
    const headings = Array.from(container.querySelectorAll('h2, h3'));

    this.items = headings.map((h, i) => {
      if (!h.id) h.id = `sec-${i}`;
      return {
        id: h.id,
        level: h.tagName.toLowerCase(),
        text: h.textContent.trim(),
      };
    });
  }

    performUpdate() {
		if (document.documentElement.dataset.prerendered === 'true') return;
		super.performUpdate();
  }

  _scrollTo(e, id) {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  render() {
	if (document.documentElement.dataset.prerendered === 'true') return nothing;
    if (!this.items.length) return null;

    return html`
      <div class="toc-sidebar">
        <div class="sidebar-title">目次</div>
        <ul class="toc-list">
          ${this.items.map(
            (item) => html`
              <li data-level=${item.level}>
                <a href="#${item.id}" @click=${(e) => this._scrollTo(e, item.id)}>
                  ${item.text}
                </a>
              </li>
            `
          )}
        </ul>
      </div>
    `;
  }
}

customElements.define('toc-sidebar', TocSidebar);
