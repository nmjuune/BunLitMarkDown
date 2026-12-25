import { html } from 'lit';
import { LightDOM } from '#LightDOM';
import '@shoelace-style/shoelace/dist/components/copy-button/copy-button.js';

export class MdCode extends LightDOM {
	constructor() {
		super();
		if (!this._isPrerendered) {
			this._rawCode = this.textContent || '';
		}
	}

	connectedCallback() {
		super.connectedCallback();
		if (this._isPrerendered) {
			const codeText = this.querySelector('code')?.textContent || '';
			const copyBtn = this.querySelector('sl-copy-button');
			if (copyBtn) copyBtn.value = codeText;
		}
	}

	render() {
		return html`
			<div class="code-block-wrapper">
				<pre>${this.slotNodes}</pre>
				<sl-copy-button .value=${this._rawCode}></sl-copy-button>
			</div>
		`;
	}
}

customElements.define('md-code', MdCode);
