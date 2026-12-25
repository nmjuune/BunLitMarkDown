// 全カスタム要素（<site-header>, <md-tabs>, <md-mermaid> 等）を登録
import './components/index.js';

// 記事ページが存在する場合のみ、コピーボタン付与と目次スクロールを有効化
const articleEl = document.getElementById('article-body');

if (articleEl) {
  // 1. コードブロックへのコピーボタン自動付与
  articleEl.querySelectorAll('pre').forEach((pre) => {
    const codeText = pre.querySelector('code')?.textContent || pre.textContent || '';
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const copyBtn = document.createElement('sl-copy-button');
    copyBtn.value = codeText;
    wrapper.appendChild(copyBtn);
  });

  // 2. 目次リンクのスムーズスクロール
  document.querySelectorAll('.toc-list a').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href')?.replace('#', '');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}
