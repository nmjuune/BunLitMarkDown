// src/syntax/inline-tag.js
function parseAttrs(attrStr) {
  if (!attrStr) return '';
  const pairs = [];
  for (const [, k, v] of attrStr.matchAll(/([a-zA-Z0-9_:-]+)="([^"]*)"/g)) {
    pairs.push(`${k}="${v}"`);
  }
  return pairs.length ? ' ' + pairs.join(' ') : '';
}

export const inlineTagExtension = {
  name: 'inlineTag',
  level: 'inline',
  start(src) {
    return src.indexOf('<__');
  },
  tokenizer(src) {
    const match = /^<__([a-zA-Z0-9_-]+)(?:\[([^\]]+)\])?(?:\{([^}]+)\})?__>/.exec(src);
    if (match) {
      return {
        type: 'inlineTag',
        raw: match[0],
        name: match[1],
        text: match[2] || '',
        attrs: parseAttrs(match[3]),
      };
    }
  },
  renderer(token) {
    if (token.name === 'title') {
      return `<meta-title>${token.text}</meta-title>`;
    }
    if (token.name === 'meta') {
      return `<meta-tag${token.attrs}></meta-tag>`;
    }
    const tagName = token.name.includes('-') ? token.name : `md-${token.name}`;
    return `<${tagName}${token.attrs}>${token.text}</${tagName}>`;
  },
};
