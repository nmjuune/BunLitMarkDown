import { html } from 'lit';
import { LightDOM } from '#LightDOM';

export class LayoutMain extends LightDOM {
	render() {
		return html`
			<main class="content-main">
				${this.slotNodes}
			</main>
		`;
	}
}

customElements.define('layout-main', LayoutMain);
