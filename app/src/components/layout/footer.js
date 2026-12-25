import { html } from 'lit';
import { LightDOM } from '#LightDOM';

export class LayoutFooter extends LightDOM {
	render() {
		return html`
		<footer class="site-footer">
			${this.slotNodes}
		</footer>
		`;
	}
}

customElements.define('layout-footer', LayoutFooter);
