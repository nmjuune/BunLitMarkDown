import { html } from 'lit';
import { LightDOM } from '#LightDOM';
import '@shoelace-style/shoelace/dist/components/button/button.js';

export class MdButton extends LightDOM {
	static properties = {
		variant: { type: String },
		copy: { type: String },
	};

	constructor() {
		super();
		this.variant = 'default';
		this.copy = '';
	}

	connectedCallback() {
		super.connectedCallback();
		if (this._isPrerendered && this.copy) {
			const btn = this.querySelector('sl-button');
			btn?.addEventListener('click', () => this._handleCopy(btn));
		}
	}

	async _handleCopy(btn) {
		if (!this.copy) return;
		await navigator.clipboard?.writeText(this.copy);
		const origText = btn.textContent;
		btn.textContent = '✅ コピーしました';
		setTimeout(() => {
			btn.textContent = origText;
		}, 1500);
	}

	render() {
		return html`
			<sl-button
				variant=${this.variant}
				@click=${(e) => this._handleCopy(e.currentTarget)}
			>
				${this.slotNodes}
			</sl-button>
		`;
	}
}

customElements.define('md-button', MdButton);
