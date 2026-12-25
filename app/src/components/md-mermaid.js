import { LitElement, html, css } from 'lit';
import mermaid from 'mermaid';

class MdMermaid extends LitElement {
  static styles = css`
    :host {
      display: block;
      margin-block: var(--size-5);
      padding: var(--size-4);
      background: var(--surface-1);
      border: 1px solid var(--surface-3);
      border-radius: var(--radius-3);
      overflow-x: auto;
      text-align: center;
    }
    svg {
      max-width: 100%;
      height: auto;
    }
  `;

  firstUpdated() {
    this._renderDiagram();
    // <html> の data-theme 変化を監視してダークモード切り替えに追従
    this._observer = new MutationObserver(() => this._renderDiagram());
    this._observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._observer?.disconnect();
  }

  async _renderDiagram() {
    const code = this.textContent?.trim();
    if (!code) return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    mermaid.initialize({
      startOnLoad: false,
      theme: isDark ? 'dark' : 'default',
    });

    try {
      const id = `mermaid-${Math.random().toString(36).slice(2)}`;
      const { svg } = await mermaid.render(id, code);
      this.renderRoot.innerHTML = svg;
    } catch (e) {
      this.renderRoot.innerHTML = `<pre style="color:var(--red-6);text-align:left;">Mermaid Error:\n${e.message}</pre>`;
    }
  }

  render() {
    return html`<div>図解を描画中...</div>`;
  }
}

customElements.define('md-mermaid', MdMermaid);
