export const containerDirective = {
  level: 'container',
  marker: ':::',
  renderer(token) {
    const name = token.meta.name;
    const attrs = token.attrs || {};

    // 1. タブコンテナ (:::tabs の中の ### 見出し をタブ名にする)
    if (name === 'tabs') {
      return `<md-tabs>${this.parser.parse(token.tokens)}</md-tabs>`;
    }

    // 2. タイムラインコンテナ (:::timeline の中の ### 見出し をステップ名にする)
    if (name === 'timeline') {
      return `<md-timeline>${this.parser.parse(token.tokens)}</md-timeline>`;
    }

    // 3. コールアウト (:::tip / :::warning / :::note)
    if (['tip', 'warning', 'note'].includes(name)) {
      const title = attrs.title || '';
      return `<md-callout type="${name}" title="${title}">${this.parser.parse(token.tokens)}</md-callout>`;
    }

    // 4. 折りたたみ詳細 (:::details{summary="..."})
    if (name === 'details') {
      const summary = attrs.summary || '詳細を見る';
      return `<md-details summary="${summary}">${this.parser.parse(token.tokens)}</md-details>`;
    }

    return false;
  },
};
