// src/page-generator.js

/**
 * トップページ（記事一覧カードグリッド）のHTMLを生成
 */
export function renderIndexPage({ articles, cssTag, jsTag }) {
  const cardsHtml = articles
    .map(
      (a) => `
      <a class="post-card" href="./${a.id}.html">
        <div class="post-card-date">📅 ${a.date}</div>
        <h2 class="post-card-title">${a.title}</h2>
        <div class="article-tags">
          ${a.tags.map((t) => `<span class="tag-badge">#${t}</span>`).join('')}
        </div>
      </a>
    `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="ja" data-theme="light" class="sl-theme-light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bun + Lit Stack Docs</title>
  ${cssTag}
</head>
<body>
  <site-header></site-header>

  <div class="home-container">
    <div class="home-hero">
      <h1>📚 技術ドキュメント一覧</h1>
      <p>Bun + Lit + Markdown + Shoelace + Zag.js + Open Props で構築された静的サイト</p>
    </div>
    <div class="post-grid">
      ${cardsHtml}
    </div>
  </div>

  ${jsTag}
</body>
</html>`;
}

/**
 * 個別記事ページ（intro.html 等）のHTMLを生成
 */
export function renderArticlePage({ article, allArticles, articleHtml, tocItems, cssTag, jsTag }) {
  const navHtml = allArticles
    .map(
      (a) => `
      <li>
        <a class="article-nav-link" href="./${a.id}.html" ${a.id === article.id ? 'aria-current="page"' : ''}>
          ${a.title}
        </a>
      </li>
    `
    )
    .join('');

  const tocHtml = tocItems
    .map(
      (item) => `
      <li data-level="${item.level}">
        <a href="#${item.id}">${item.text}</a>
      </li>
    `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="ja" data-theme="light" class="sl-theme-light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${article.title}</title>
  ${cssTag}
</head>
<body>
  <site-header></site-header>

  <div class="page-container">
    <!-- 左サイドバー：他ページへの通常のリンク遷移 -->
    <nav class="nav-sidebar">
      <div class="sidebar-title">記事一覧</div>
      <ul class="article-nav-list">
        <li><a class="article-nav-link" href="./index.html">🏠 トップへ戻る</a></li>
        ${navHtml}
      </ul>
    </nav>

    <!-- 中央：事前レンダリング済みの記事本文 -->
    <main class="article-card">
      <div class="article-meta">
        <h1 class="article-title">${article.title}</h1>
        <div class="article-tags">
          ${article.date ? `<span>📅 ${article.date}</span>` : ''}
          ${article.tags.map((t) => `<span class="tag-badge">#${t}</span>`).join('')}
        </div>
      </div>
      <article id="article-body" class="markdown-body">
        ${articleHtml}
      </article>
    </main>

    <!-- 右サイドバー：目次 -->
    <aside class="toc-sidebar">
      <div class="sidebar-title">目次</div>
      <ul class="toc-list">
        ${tocHtml}
      </ul>
    </aside>
  </div>

  ${jsTag}
</body>
</html>`;
}
