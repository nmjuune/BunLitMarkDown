import { html } from 'lit';
import { LightDOM } from '#LightDOM';

export class LayoutHeader extends LightDOM {
	render() {
		return html`
		<header class="site-header">
			${this.slotNodes}
		</header>
		`;
	}
}

customElements.define('layout-header', LayoutHeader);
