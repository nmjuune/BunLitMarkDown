// server.js
import { mkdir, rm } from 'node:fs/promises';
import { dirname } from 'node:path';
import { SiteRenderer } from './lib/class/SiteRenderer.js';

/**
 * サイト生成エンジンのインスタンス初期化
 * 1つの .md ファイルから CSS / JS / 画像をすべてインライン化した単一 HTML を組み立てる
 */
const site = new SiteRenderer({
	markdownDir: './src/markdown',
	syntaxDir: './src/syntax',
	componentsDir: './src/components',
	entryCss: './src/main.css',
});

/**
 * 開発プレビュー用の軽量 HTTP サーバーを起動する
 * アクセスされた URL に応じてリアルタイムで Markdown を変換して返す
 *
 * @param {object} options
 * @param {number} [options.port=3480] - 待受ポート番号
 * @param {boolean} [options.minify=false] - CSS/JS の圧縮有無
 */
function startServer({ port = 3480, minify = false } = {}) {
	return Bun.serve({
		port,
		async fetch(req) {
			try {
				const rawPath = new URL(req.url).pathname;
				// 末尾スラッシュ（例: "/" や "/guides/"）は自動的に index へ補完する
				const normalized = rawPath.endsWith('/') ? `${rawPath}index` : rawPath;
				// 先頭の "/" と末尾の ".html" を取り除き、ページID（例: "guides/syntax"）を抽出
				const pageId = normalized.replace(/^\/|(\.html)$/g, '');

				const html = await site.renderPage(pageId, { minify });
				if (!html) return new Response('Not Found', { status: 404 });

				return new Response(html, {
					headers: { 'Content-Type': 'text/html; charset=utf-8' },
				});
			} catch (err) {
				console.error('Server Error:', err);
				return new Response(`<pre>${err.message}</pre>`, {
					status: 500,
					headers: { 'Content-Type': 'text/html; charset=utf-8' },
				});
			}
		},
	});
}

/**
 * 実行タスク定義（dev: 開発サーバー / build: 単一HTML静的出力）
 */
const tasks = {
	/**
	 * 開発モード: 非圧縮（デバッグしやすい状態）でローカルサーバーを起動
	 */
	dev() {
		startServer({ port: 3480, minify: false });
		console.log('🚀 Dev server running at http://localhost:3480');
	},

	/**
	 * ビルドモード:
	 * Chromium（Playwright）を介さず、Bun 上で直接全ページの単一 HTML を生成して書き出す。
	 * 必要な CSS・JS・画像はすでに HTML 内にインライン展開されているため、
	 * 外部ファイル分割なしでそのまま公開・閲覧可能な完結型 HTML が出力される。
	 */
	async build() {
		const startTime = performance.now();
		const outDir = './dist';

		// 古いビルド成果物をクリーンアップして出力先を再作成
		await rm(outDir, { recursive: true, force: true });
		await mkdir(outDir, { recursive: true });

		// サブフォルダを含む全 .md ファイルのページID一覧を取得
		const pageIds = await site.getPageIds();

		for (const id of pageIds) {
			// 本番用に CSS/JS を圧縮（minify: true）した単一 HTML を生成
			const html = await site.renderPage(id, { minify: true });
			if (!html) continue;

			const outPath = `${outDir}/${id}.html`;

			// サブフォルダ（例: ./dist/guides）が存在しない場合は再帰的に作成
			await mkdir(dirname(outPath), { recursive: true });
			await Bun.write(outPath, html);
			console.log(`✅ Built: ${outPath}`);
		}

		const elapsed = (performance.now() - startTime).toFixed(1);
		console.log(`⚡ Build completed in ${elapsed}ms (${pageIds.length} pages)`);
	},
};

// package.json の scripts（bun run dev / bun run build）または CLI 引数からタスクを決定
const taskName = Bun.env.npm_lifecycle_event || Bun.argv[2] || 'dev';

if (tasks[taskName]) {
	await tasks[taskName]();
} else {
	console.error(`Unknown task: ${taskName}`);
	console.error(`Available tasks: ${Object.keys(tasks).join(', ')}`);
	process.exit(1);
}
