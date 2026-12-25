import { LitElement, html } from 'lit';
import '@shoelace-style/shoelace/dist/components/copy-button/copy-button.js';

export class ArticleBody extends LitElement {
  constructor() {
    super();
    this._children = Array.from(this.childNodes);
  }

  firstUpdated() {
    this.querySelectorAll('pre').forEach((pre) => {
      if (pre.parentElement?.classList.contains('code-block-wrapper')) return;

      const codeText = pre.querySelector('code')?.textContent || pre.textContent || '';
      const wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper';
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      const copyBtn = document.createElement('sl-copy-button');
      copyBtn.value = codeText;
      wrapper.appendChild(copyBtn);
    });
  }

  render() {
    return html`${this._children}`;
  }
}

customElements.define('article-body', ArticleBody);
