import { html } from 'lit';
import { LightDOM } from '#LightDOM';

export class LayoutHtml extends LightDOM {
	constructor() {
		super();
		if (!this._isPrerendered) {
			this._headEl = this.querySelector('layout-head');
			this._headerEl = this.querySelector('layout-header');
			this._mainEl = this.querySelector('layout-main');
			this._footerEl = this.querySelector('layout-footer');

			const looseNodes = this.slotNodes.filter(
				(n) => !['LAYOUT-HEAD', 'LAYOUT-HEADER', 'LAYOUT-MAIN', 'LAYOUT-FOOTER'].includes(n.nodeName)
			);
			if (!this._mainEl && looseNodes.some((n) => n.textContent?.trim() || n.nodeType === 1)) {
				this._mainEl = document.createElement('layout-main');
				looseNodes.forEach((n) => this._mainEl.appendChild(n));
			}
		}
	}

	connectedCallback() {
		super.connectedCallback();
		const savedTheme = localStorage.getItem('theme');
		for (const attr of this.attributes) {
			if (savedTheme && (attr.name === 'data-theme' || attr.name === 'class')) continue;
			document.documentElement.setAttribute(attr.name, attr.value);
		}
	}

	render() {
		return html`
			${this._headEl}
			${this._headerEl}
			${this._mainEl}
			${this._footerEl}
		`;
	}
}

customElements.define('layout-html', LayoutHtml);
