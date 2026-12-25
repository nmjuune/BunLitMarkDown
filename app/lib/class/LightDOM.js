import { LitElement } from 'lit';

export class LightDOM extends LitElement {
	createRenderRoot() {
		return this;
	}

	constructor() {
		super();
		this._isPrerendered = document.documentElement.dataset.prerendered === 'true';

		if (!this._isPrerendered) {
			this._slotNodes = Array.from(this.childNodes);
		}
	}

	get slotNodes() {
		return this._slotNodes || [];
	}

	performUpdate() {
		if (this._isPrerendered) return;
		super.performUpdate();
	}
}
