// src/syntax/code-block.js
import hljs from 'highlight.js';

export const codeBlockExtension = {
  renderer: {
    code(token) {
      if (token.lang === 'mermaid') {
        return `<md-mermaid>${token.text}</md-mermaid>`;
      }
      const language = hljs.getLanguage(token.lang) ? token.lang : 'plaintext';
      const highlighted = hljs.highlight(token.text, { language }).value;
      return `<md-code><code class="hljs language-${language}">${highlighted}</code></md-code>`;
    },
  },
};
