export const tabsDirective = {
  level: 'container',
  marker: '::::', // 外側は4つ
  renderer(token) {
    if (token.meta.name !== 'tabs') return false;
    return `<md-tabs>${this.parser.parse(token.tokens)}</md-tabs>`;
  },
};

export const tabItemDirective = {
  level: 'container',
  marker: ':::', // 内側は3つ
  renderer(token) {
    if (token.meta.name !== 'tab') return false;
    const label = token.attrs?.label || 'Tab';
    return `<div data-label="${label}">${this.parser.parse(token.tokens)}</div>`;
  },
};
