import { parseFrontmatter } from '../md-parser.js';

import introRaw from './01-intro.md' with { type: 'text' };
import syntaxGuideRaw from './02-syntax-guide.md' with { type: 'text' };

// 新しい記事を追加したらここに足すだけ
const rawArticles = [
  { id: 'intro', raw: introRaw },
  { id: 'syntax-guide', raw: syntaxGuideRaw },
];

export const articles = rawArticles.map(({ id, raw }) => {
  const { meta, body } = parseFrontmatter(raw);
  return {
    id,
    title: meta.title || id,
    date: meta.date || '',
    tags: meta.tags || [],
    body,
  };
});
