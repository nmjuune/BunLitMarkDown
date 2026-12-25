export const calloutDirective = {
  level: 'container',
  marker: ':::', // :::tip{title="..."} / :::warning{title="..."} / :::note{title="..."}
  renderer(token) {
    const name = token.meta.name;
    if (!['tip', 'warning', 'note'].includes(name)) return false;
    const title = token.attrs?.title || '';
    return `<md-callout type="${name}" title="${title}">${this.parser.parse(token.tokens)}</md-callout>`;
  },
};
