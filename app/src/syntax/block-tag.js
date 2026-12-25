// src/syntax/block-tag.js
import { extractIndentedBlock } from '#indent-rule';

const LAYOUT_COMPONENT_TAGS = new Set(['html', 'head', 'header', 'main', 'footer']);
const NATIVE_HTML_TAGS = new Set(['div', 'article', 'section', 'aside', 'nav']);

function parseAttrs(attrStr) {
  if (!attrStr) return '';
  const pairs = [];
  for (const [, k, v] of attrStr.matchAll(/([a-zA-Z0-9_:-]+)="([^"]*)"/g)) {
    pairs.push(`${k}="${v}"`);
  }
  return pairs.length ? ' ' + pairs.join(' ') : '';
}

export const blockTagExtension = {
  name: 'blockTag',
  level: 'block',
  start(src) {
    const match = /^[ \t]*<<<[ \t]+/m.exec(src);
    return match ? match.index : undefined;
  },
  tokenizer(src) {
    const openMatch = /^([ \t]*)<<<[ \t]+([a-zA-Z0-9_-]+)(?:\{([^}]+)\})?[ \t]*(?:\r?\n|$)/.exec(src);
    if (!openMatch) return;

    const baseWs = openMatch[1];
    const name = openMatch[2];
    const attrs = parseAttrs(openMatch[3]);

    const lines = src.split(/\r?\n/);
    const { endLineIdx, dedentedBody } = extractIndentedBlock(lines, baseWs, name);

    const raw = lines.slice(0, endLineIdx + 1).join('\n');
    const tokens = [];
    if (dedentedBody.trim()) {
      this.lexer.blockTokens(dedentedBody, tokens);
    }

    return {
      type: 'blockTag',
      raw,
      name,
      attrs,
      tokens,
    };
  },
  renderer(token) {
    let tagName;
    if (LAYOUT_COMPONENT_TAGS.has(token.name)) {
      tagName = `layout-${token.name}`;
    } else if (NATIVE_HTML_TAGS.has(token.name)) {
      tagName = token.name;
    } else {
      tagName = `md-${token.name}`;
    }
    return `<${tagName}${token.attrs}>${this.parser.parse(token.tokens)}</${tagName}>`;
  },
};


export const standaloneComponentBlockExtension = {
  name: 'standaloneComponentBlock',
  level: 'block',
  start(src) {
    const match = /^[ \t]*<__/m.exec(src);
    return match ? match.index : undefined;
  },
  tokenizer(src) {
    // 1行まるごと <__要素名[テキスト]{属性}__> のみの行にマッチ
    const match = /^[ \t]*<__([a-zA-Z0-9_-]+)(?:\[([^\]]+)\])?(?:\{([^}]+)\})?__>[ \t]*(?:\r?\n|$)/.exec(src);
    if (match) {
      return {
        type: 'standaloneComponentBlock',
        raw: match[0],
        name: match[1],
        text: match[2] || '',
        attrs: parseAttrs(match[3]),
      };
    }
  },
  renderer(token) {
    if (token.name === 'title') return `<meta-title>${token.text}</meta-title>\n`;
    if (token.name === 'meta') return `<meta-tag${token.attrs}></meta-tag>\n`;
    const tagName = token.name.includes('-') ? token.name : `md-${token.name}`;
    return `<${tagName}${token.attrs}>${token.text}</${tagName}>\n`;
  },
};

