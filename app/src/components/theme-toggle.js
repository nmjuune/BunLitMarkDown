// src/components/theme-toggle.js
import { LitElement, html } from 'lit';
import * as zagSwitch from '@zag-js/switch';
import { ZagController } from '#zag-controller';

function applyTheme(isDark) {
  const theme = isDark ? 'dark' : 'light';
  localStorage.setItem('theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.className = `sl-theme-${theme}`;

  // プリレンダリング済みDOM側の表示も強制同期
  const root = document.querySelector('theme-toggle');
  if (root) {
    const state = isDark ? 'checked' : 'unchecked';
    root.querySelectorAll('[data-part]').forEach((el) => el.setAttribute('data-state', state));
    const input = root.querySelector('input');
    if (input) input.checked = isDark;
    const label = root.querySelector('[data-part="label"]');
    if (label) label.textContent = isDark ? '🌙 Dark' : '☀️ Light';
  }
}

const savedTheme = localStorage.getItem('theme');
const isInitialDark = savedTheme === 'dark';
if (savedTheme) {
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.documentElement.className = `sl-theme-${savedTheme}`;
}

export class ThemeToggle extends LitElement {
  createRenderRoot() {
    return this;
  }

  zag = new ZagController(
    this,
    zagSwitch.machine,
    {
      id: 'theme-switch',
      defaultChecked: isInitialDark,
      onCheckedChange({ checked }) {
        applyTheme(checked);
      },
    },
    zagSwitch.connect,
    (api, root) => [
      [root.querySelector('[data-part="root"]'), api.getRootProps()],
      [root.querySelector('[data-part="control"]'), api.getControlProps()],
      [root.querySelector('[data-part="thumb"]'), api.getThumbProps()],
      [root.querySelector('[data-part="label"]'), api.getLabelProps()],
      [root.querySelector('input'), api.getHiddenInputProps()],
    ]
  );

  connectedCallback() {
    super.connectedCallback();
    if (document.documentElement.dataset.prerendered === 'true') {
      queueMicrotask(() => {
        // 現在の localStorage の状態に合わせてスイッチの見た目を同期してからイベント接続
        applyTheme(localStorage.getItem('theme') === 'dark');
        this.zag.hostUpdated();
      });
    }
  }

  performUpdate() {
    if (document.documentElement.dataset.prerendered === 'true') return;
    super.performUpdate();
  }

  render() {
    const api = this.zag.api;
    return html`
      <label data-part="root" class="theme-switch">
        <input />
        <span data-part="control" class="theme-switch-control">
          <span data-part="thumb" class="theme-switch-thumb"></span>
        </span>
        <span data-part="label" class="theme-switch-label">
          ${api.checked ? '🌙 Dark' : '☀️ Light'}
        </span>
      </label>
    `;
  }
}

customElements.define('theme-toggle', ThemeToggle);
