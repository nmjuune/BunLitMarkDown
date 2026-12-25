import { LitElement, html, css } from 'lit';
import * as zagSwitch from '@zag-js/switch';
import { ZagController } from '../zag-controller.js';

class ThemeToggle extends LitElement {
  static properties = {
    isDark: { type: Boolean },
  };

  static styles = css`
    .theme-switch {
      display: inline-flex;
      align-items: center;
      gap: var(--size-2);
      cursor: pointer;
      user-select: none;
      font-size: var(--font-size-1);
      color: var(--text-2);
    }
    .switch-control {
      position: relative;
      width: 42px;
      height: 24px;
      background: var(--surface-3);
      border-radius: var(--radius-round);
      transition: background-color 0.2s ease;
      padding: 2px;
      box-sizing: border-box;
    }
    .switch-control[data-state="checked"] {
      background: var(--indigo-6);
    }
    .switch-thumb {
      display: block;
      width: 20px;
      height: 20px;
      background: var(--gray-0);
      border-radius: var(--radius-round);
      box-shadow: var(--shadow-1);
      transition: transform 0.2s var(--ease-spring-2);
    }
    .switch-thumb[data-state="checked"] {
      transform: translateX(18px);
    }
  `;

  constructor() {
    super();
    const saved = localStorage.getItem('app-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.isDark = saved ? saved === 'dark' : prefersDark;
    this._applyTheme(this.isDark);

    this.switchCtrl = new ZagController(
      this,
      zagSwitch.machine,
      {
        id: 'theme-switch',
        defaultChecked: this.isDark,
        onCheckedChange: ({ checked }) => {
          this.isDark = checked;
          this._applyTheme(checked);
        },
      },
      zagSwitch.connect,
      (api, root) => [
        [root.querySelector('#sw-root'), api.getRootProps()],
        [root.querySelector('#sw-input'), api.getHiddenInputProps()],
        [root.querySelector('#sw-control'), api.getControlProps()],
        [root.querySelector('#sw-thumb'), api.getThumbProps()],
        [root.querySelector('#sw-label'), api.getLabelProps()],
      ]
    );
  }

  _applyTheme(isDark) {
    const htmlEl = document.documentElement;
    const theme = isDark ? 'dark' : 'light';
    htmlEl.setAttribute('data-theme', theme);
    htmlEl.classList.toggle('sl-theme-dark', isDark);
    htmlEl.classList.toggle('sl-theme-light', !isDark);
    localStorage.setItem('app-theme', theme);
  }

  render() {
    return html`
      <label id="sw-root" class="theme-switch">
        <input id="sw-input" />
        <span id="sw-control" class="switch-control">
          <span id="sw-thumb" class="switch-thumb"></span>
        </span>
        <span id="sw-label">${this.isDark ? '🌙 Dark' : '☀️ Light'}</span>
      </label>
    `;
  }
}

customElements.define('theme-toggle', ThemeToggle);
