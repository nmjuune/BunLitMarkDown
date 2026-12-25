import { LitElement } from 'lit';

export class LayoutHead extends LitElement {
  connectedCallback() {
    super.connectedCallback();

    const titleEl = this.querySelector('meta-title');
    if (titleEl?.textContent) {
      document.title = titleEl.textContent.trim();
    }

    this.querySelectorAll('meta-tag').forEach((el) => {
      const meta = document.createElement('meta');
      for (const attr of el.attributes) {
        meta.setAttribute(attr.name, attr.value);
      }
      document.head.appendChild(meta);
    });

    // 中身を完全に空にして画面に表示させない
    this.innerHTML = '';
  }

  render() {
    return null;
  }
}

customElements.define('layout-head', LayoutHead);
