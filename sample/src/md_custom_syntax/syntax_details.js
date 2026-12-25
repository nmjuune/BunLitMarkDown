export const detailsDirective = {
  level: 'container',
  marker: ':::', // :::details{summary="..."}
  renderer(token) {
    if (token.meta.name !== 'details') return false;
    const summary = token.attrs?.summary || '詳細を見る';
    return `<md-details summary="${summary}">${this.parser.parse(token.tokens)}</md-details>`;
  },
};
