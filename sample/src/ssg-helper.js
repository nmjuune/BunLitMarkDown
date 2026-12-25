// src/ssg-helper.js
import { marked } from './md-parser.js';
import { articles } from './articles/index.js';

/**
 * Markdown本文をHTMLに変換し、見出し(h1〜h3)から目次データを抽出する
 */
export function compileArticleContent(markdownBody) {
  const articleHtml = marked.parse(markdownBody, { async: false });
  const tocItems = [];

  // Bun標準の HTMLRewriter で見出しタグとテキストを安全に抽出
  let currentHeading = null;
  const rewriter = new HTMLRewriter().on('h1, h2, h3', {
    element(el) {
      const id = el.getAttribute('id') || `sec-${tocItems.length}`;
      el.setAttribute('id', id);
      currentHeading = {
        id,
        level: el.tagName.toLowerCase(),
        text: '',
      };
      tocItems.push(currentHeading);
    },
    text(chunk) {
      if (currentHeading) {
        currentHeading.text += chunk.text;
        if (chunk.lastInTextNode) {
          currentHeading = null;
        }
      }
    },
  });

  const processedHtml = rewriter.transform(articleHtml);
  return { articleHtml: processedHtml, tocItems };
}

export { articles };
