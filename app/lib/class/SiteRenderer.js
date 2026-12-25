// lib/class/SiteRenderer.js
import { resolve, relative } from 'node:path';
import { createMarkdownParser } from '../module/syntax-helper.js';
import { buildUsedAssets } from '../module/component-helper.js';

const BASE_TEMPLATE =
	'<!DOCTYPE html><html><head><meta charset="UTF-8" /><title>Document</title><template id="assets"></template></head><body><template id="body"></template></body></html>';

export class SiteRenderer {
	constructor({ markdownDir, syntaxDir, componentsDir, entryJs, entryCss }) {
		this.markdownDir = markdownDir;
		this.syntaxDir = syntaxDir;
		this.componentsDir = componentsDir;
		this.entryJs = entryJs;
		this.entryCss = entryCss;
	}

	/**
	 * サブフォルダを含めて全ページID（['index', 'guides/intro', ...]）を返す
	 */
	async getPageIds() {
		const glob = new Bun.Glob('**/*.md');
		const ids = [];

		for await (const file of glob.scan({ cwd: this.markdownDir })) {
			// Windows環境対策で \ を / に正規化してから .md を除去
			ids.push(file.replace(/\\/g, '/').replace(/\.md$/, ''));
		}

		return ids.sort();
	}

	/**
	 * 指定した1ページ分の HTML を生成する（例: 'guides/intro' -> src/markdown/guides/intro.md）
	 */
	async renderPage(pageId, { minify = false } = {}) {
		const baseDir = resolve(this.markdownDir);
		const mdPath = resolve(baseDir, `${pageId}.md`);

		// markdownDir の外への不正アクセス（../ 等）を防止
		if (relative(baseDir, mdPath).startsWith('..')) {
			return null;
		}

		const mdFile = Bun.file(mdPath);
		if (!(await mdFile.exists())) {
			return null;
		}

		const rawMd = await mdFile.text();
		const marked = await createMarkdownParser(this.syntaxDir);
		const compiledHtml = marked.parse(rawMd, { async: false });

		const { cssText, jsTexts } = await buildUsedAssets({
			compiledHtml,
			componentsDir: this.componentsDir,
			entryJs: this.entryJs,
			entryCss: this.entryCss,
			minify,
		});

		const assetsPayload = [
			cssText ? `<style>${cssText}</style>` : '',
			...jsTexts.map((js) => `<script type="module">${js}</script>`),
		].join('');

		return new HTMLRewriter()
			.on('template#assets', {
				element(el) {
					el.replace(assetsPayload, { html: true });
				},
			})
			.on('template#body', {
				element(el) {
					el.replace(compiledHtml, { html: true });
				},
			})
			.transform(BASE_TEMPLATE);
	}
}
