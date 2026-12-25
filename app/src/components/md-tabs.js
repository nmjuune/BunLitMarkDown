// src/components/md-tabs.js
import { LitElement, html } from 'lit';

export class MdTabs extends LitElement {
  createRenderRoot() {
    return this;
  }

  static properties = {
    activeIndex: { type: Number },
  };

  constructor() {
    super();
    this.activeIndex = 0;
    this._tabs = [];

    if (document.documentElement.dataset.prerendered !== 'true') {
      const children = Array.from(this.children);
      let currentTab = null;

      for (const el of children) {
        if (el.tagName === 'H3') {
          currentTab = { label: el.textContent.trim(), nodes: [] };
          this._tabs.push(currentTab);
          el.remove();
        } else if (currentTab) {
          currentTab.nodes.push(el);
        }
      }
    }
  }

  connectedCallback() {
    super.connectedCallback();
    if (document.documentElement.dataset.prerendered === 'true') {
      queueMicrotask(() => {
        const btns = Array.from(this.querySelectorAll('.md-tab-btn'));
        const panels = Array.from(this.querySelectorAll('.md-tab-panel'));
        btns.forEach((btn, idx) => {
          btn.addEventListener('click', () => {
            btns.forEach((b, i) => b.setAttribute('aria-selected', i === idx ? 'true' : 'false'));
            panels.forEach((p, i) => (p.hidden = i !== idx));
          });
        });
      });
    }
  }

  performUpdate() {
    if (document.documentElement.dataset.prerendered === 'true') return;
    super.performUpdate();
  }

  render() {
    if (!this._tabs.length) return null;

    return html`
      <div class="md-tabs-wrapper">
        <div class="md-tabs-list" role="tablist">
          ${this._tabs.map(
            (tab, idx) => html`
              <button
                type="button"
                role="tab"
                class="md-tab-btn"
                aria-selected=${this.activeIndex === idx ? 'true' : 'false'}
                @click=${() => (this.activeIndex = idx)}
              >
                ${tab.label}
              </button>
            `
          )}
        </div>
        <div class="md-tabs-panels">
          ${this._tabs.map(
            (tab, idx) => html`
              <div class="md-tab-panel" ?hidden=${this.activeIndex !== idx}>
                ${tab.nodes}
              </div>
            `
          )}
        </div>
      </div>
    `;
  }
}

customElements.define('md-tabs', MdTabs);
