export const timelineDirective = {
  level: 'container',
  marker: '::::', // 外側は4つ
  renderer(token) {
    if (token.meta.name !== 'timeline') return false;
    return `<md-timeline>${this.parser.parse(token.tokens)}</md-timeline>`;
  },
};

export const stepItemDirective = {
  level: 'container',
  marker: ':::', // 内側は3つ
  renderer(token) {
    if (token.meta.name !== 'step') return false;
    const title = token.attrs?.title || 'Step';
    return `<div data-step="${title}">${this.parser.parse(token.tokens)}</div>`;
  },
};
