import { LitElement, html, css } from 'lit';

class MdTimeline extends LitElement {
  static styles = css`
    :host {
      display: block;
      margin-block: var(--size-5);
      padding-left: var(--size-4);
      border-left: 2px solid var(--indigo-5);
    }
    ::slotted(.timeline-step) {
      position: relative;
      padding-left: var(--size-4);
      padding-bottom: var(--size-4);
    }
    ::slotted(.timeline-step:last-child) {
      padding-bottom: 0;
    }
  `;

  connectedCallback() {
    super.connectedCallback();
    if (this.querySelector('.timeline-step')) return;

    const children = Array.from(this.children);
    const groups = [];
    let current = null;

    for (const el of children) {
      if (el.tagName === 'H3') {
        current = { title: el.textContent.trim(), elements: [] };
        groups.push(current);
      } else if (current) {
        current.elements.push(el);
      }
    }

    this.innerHTML = '';
    groups.forEach((g) => {
      const stepDiv = document.createElement('div');
      stepDiv.className = 'timeline-step';
      stepDiv.innerHTML = `<strong style="color: var(--indigo-5); display: block; margin-bottom: var(--size-1);">● ${g.title}</strong>`;
      g.elements.forEach((el) => stepDiv.appendChild(el));
      this.appendChild(stepDiv);
    });
  }

  render() {
    return html`<slot></slot>`;
  }
}

customElements.define('md-timeline', MdTimeline);
