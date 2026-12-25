import { LitElement, html, css } from 'lit';
import * as zagTabs from '@zag-js/tabs';
import { ZagController } from '../zag-controller.js';

class MdTabs extends LitElement {
  static properties = {
    labels: { type: Array },
    activeTab: { type: String },
  };

  static styles = css`
    :host {
      display: block;
      margin-block: var(--size-4);
      border: 1px solid var(--surface-3);
      border-radius: var(--radius-3);
      background: var(--surface-1);
      overflow: hidden;
    }
    .tablist {
      display: flex;
      background: var(--surface-2);
      border-bottom: 1px solid var(--surface-3);
      padding: var(--size-1) var(--size-2) 0;
      gap: var(--size-1);
    }
    .tab {
      border: none;
      background: transparent;
      padding: var(--size-2) var(--size-3);
      font-family: var(--font-mono);
      font-size: var(--font-size-1);
      color: var(--text-2);
      cursor: pointer;
      border-bottom: 2px solid transparent;
    }
    .tab[data-state="active"] {
      color: var(--indigo-5);
      border-bottom-color: var(--indigo-5);
      font-weight: var(--font-weight-7);
    }
    .panels {
      padding: var(--size-3);
    }
    ::slotted([hidden]) {
      display: none !important;
    }
  `;

  constructor() {
    super();
    this.labels = [];
    this.activeTab = '0';

    this.tabsCtrl = new ZagController(
      this,
      zagTabs.machine,
      {
        id: `md-tabs-${Math.random().toString(36).slice(2)}`,
        defaultValue: '0',
        onValueChange: ({ value }) => {
          this.activeTab = value;
          this._syncPanels();
        },
      },
      zagTabs.connect,
      () => []
    );
  }

  connectedCallback() {
    super.connectedCallback();
    // すでに分割済みならスキップ
    if (this.labels.length > 0) return;

    const children = Array.from(this.children);
    const groups = [];
    let current = null;

    for (const el of children) {
      if (el.tagName === 'H3') {
        current = { label: el.textContent.trim(), elements: [] };
        groups.push(current);
      } else if (current) {
        current.elements.push(el);
      }
    }

    this.innerHTML = '';
    this.labels = groups.map((g, i) => {
      const panel = document.createElement('div');
      panel.setAttribute('data-label', g.label);
      panel.setAttribute('slot', `panel-${i}`);
      g.elements.forEach((el) => panel.appendChild(el));
      this.appendChild(panel);
      return g.label;
    });

    this._syncPanels();
  }

  _syncPanels() {
    const panels = Array.from(this.querySelectorAll('[data-label]'));
    panels.forEach((p, i) => {
      p.hidden = String(i) !== this.activeTab;
    });
  }

  _selectTab(index) {
    const val = String(index);
    this.tabsCtrl.api.setValue(val);
    this.activeTab = val;
    this._syncPanels();
  }

  render() {
    const api = this.tabsCtrl.api;
    return html`
      <div class="tablist" role="tablist">
        ${this.labels.map((label, i) => {
          const val = String(i);
          const triggerProps = api.getTriggerProps({ value: val });
          return html`
            <button
              id="tab-${val}"
              class="tab"
              role="tab"
              type="button"
              data-state=${triggerProps['data-state']}
              aria-selected=${triggerProps['aria-selected']}
              @click=${() => this._selectTab(i)}
            >
              ${label}
            </button>
          `;
        })}
      </div>
      <div class="panels">
        ${this.labels.map((_, i) => html`<slot name="panel-${i}"></slot>`)}
      </div>
    `;
  }
}

customElements.define('md-tabs', MdTabs);
