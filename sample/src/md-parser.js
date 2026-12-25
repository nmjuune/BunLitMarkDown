import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import { createDirectives } from 'marked-directive';
import markedAlert from 'marked-alert';
import markedFootnote from 'marked-footnote';
import markedKatex from 'marked-katex-extension';
import { gfmHeadingId } from 'marked-gfm-heading-id';
import hljs from 'highlight.js';

import { customDirectives } from './md_custom_syntax/index.js';

export function parseFrontmatter(rawMd) {
  const match = rawMd.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: rawMd };

  const meta = {};
  match[1].split('\n').forEach((line) => {
    const [key, ...rest] = line.split(':');
    if (key && rest.length) {
      let val = rest.join(':').trim();
      if (val.startsWith('[') && val.endsWith(']')) {
        val = val
          .slice(1, -1)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
      meta[key.trim()] = val;
    }
  });
  return { meta, body: match[2] };
}

// ```mermaid コードブロックだけを <md-mermaid> に流すカスタムレンダラー
const mermaidRenderer = {
  renderer: {
    code(token) {
      if (token.lang === 'mermaid') {
        return `<md-mermaid>${token.text}</md-mermaid>`;
      }
      return false; // それ以外の言語は marked-highlight に任せる
    },
  },
};

export const marked = new Marked(
  markedHighlight({
    emptyLangClass: 'hljs',
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      if (lang === 'mermaid') return code;
      const language = hljs.getLanguage(lang) ? lang : 'plaintext';
      return hljs.highlight(code, { language }).value;
    },
  }),
  mermaidRenderer,
  markedAlert(),
  markedFootnote(),
  markedKatex({ throwOnError: false }),
  gfmHeadingId(),
  createDirectives(customDirectives)
);
