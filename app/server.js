// server.js
import { mkdir, rm } from 'node:fs/promises';
import { dirname } from 'node:path';
import { chromium } from 'playwright';
import { SiteRenderer } from './lib/class/SiteRenderer.js';

const site = new SiteRenderer({
  markdownDir: './src/markdown',
  syntaxDir: './src/syntax',
  componentsDir: './src/components',
  entryCss: './src/main.css',
});

function startServer({ port = 3480, minify = false } = {}) {
  return Bun.serve({
    port,
    async fetch(req) {
      try {
        const rawPath = new URL(req.url).pathname;
		const normalized = rawPath.endsWith('/') ? `${rawPath}index` : rawPath;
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

const tasks = {
	dev() {
		startServer({ port: 3480, minify: false });
		console.log('🚀 Dev server running at http://localhost:3480');
	},
	async build() {
		const outDir = './dist';
		await rm(outDir, { recursive: true, force: true });
		await mkdir(outDir, { recursive: true });

		const server = startServer({ port: 3481, minify: true });
		const browser = await chromium.launch();

		try {
			const page = await browser.newPage();
			const pageIds = await site.getPageIds();

			for (const id of pageIds) {
				await page.goto(`http://localhost:3481/${id}.html`, {
					waitUntil: 'networkidle',
				});
				await page.waitForTimeout(300);
				await page.evaluate(() => {
					document.documentElement.dataset.prerendered = 'true';
				});

				const renderedHtml = await page.content();
				const outPath = `${outDir}/${id}.html`;

				// サブフォルダ（例: ./dist/guides）を自動作成してから保存
				await mkdir(dirname(outPath), { recursive: true });
				await Bun.write(outPath, renderedHtml);
				console.log(`✅ Built: ${outPath}`);
			}
		} finally {
			await browser.close();
			server.stop();
		}
	},
};

const taskName = Bun.env.npm_lifecycle_event || Bun.argv[2] || 'dev';

if (tasks[taskName]) {
  await tasks[taskName]();
} else {
  console.error(`Unknown task: ${taskName}`);
  console.error(`Available tasks: ${Object.keys(tasks).join(', ')}`);
  process.exit(1);
}
