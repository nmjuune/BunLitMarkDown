// lib/class/SiteRenderer.js
import { resolve, relative } from 'node:path';
import { createMarkdownParser } from '../module/syntax-helper.js';
import { buildUsedAssets } from '../module/component-helper.js';

/**
 * 全ページ共通の最小 HTML 骨格テンプレート
 * HTMLRewriter を使って <template id="assets"> と <template id="body"> を
 * 実際の CSS/JS と変換済み HTML に置換する（<template> タグ自体は消滅する）
 */
const BASE_TEMPLATE =
	'<!DOCTYPE html><html><head><meta charset="UTF-8" /><title>Document</title><template id="assets"></template></head><body><template id="body"></template></body></html>';

/**
 * 1つの Markdown ファイルを読み込み、必要な CSS・JS・画像をすべてインライン化した
 * 完全自己完結型の単一 HTML 文字列へ変換する司令塔クラス
 */
export class SiteRenderer {
	constructor({ markdownDir, syntaxDir, componentsDir, entryJs, entryCss }) {
		this.markdownDir = markdownDir;
		this.syntaxDir = syntaxDir;
		this.componentsDir = componentsDir;
		this.entryJs = entryJs;
		this.entryCss = entryCss;
	}

	/**
	 * markdownDir 配下を再帰的にスキャンし、全ページの ID 一覧を返す
	 * 例: "index.md" -> "index", "guides/syntax.md" -> "guides/syntax"
	 *
	 * @returns {Promise<string[]>} ソート済みのページ ID 配列
	 */
	async getPageIds() {
		const glob = new Bun.Glob('**/*.md');
		const ids = [];

		for await (const file of glob.scan({ cwd: this.markdownDir })) {
			// Windows 環境のパス区切り（\）を URL 用の（/）へ統一してから拡張子を除去
			ids.push(file.replace(/\\/g, '/').replace(/\.md$/, ''));
		}

		return ids.sort();
	}

	/**
	 * 指定された 1 ページ分の自己完結型 HTML を生成する
	 *
	 * @param {string} pageId - 対象ページ ID（例: 'guides/intro'）
	 * @param {object} [options]
	 * @param {boolean} [options.minify=false] - 埋め込む CSS / JS を圧縮するかどうか
	 * @returns {Promise<string | null>} 完成した HTML 文字列（存在しない・不正パスの場合は null）
	 */
	async renderPage(pageId, { minify = false } = {}) {
		const baseDir = resolve(this.markdownDir);
		const mdPath = resolve(baseDir, `${pageId}.md`);

		// ディレクトリトラバーサル対策（"../" 等で markdownDir の外へアクセスするのを防止）
		if (relative(baseDir, mdPath).startsWith('..')) {
			return null;
		}

		const mdFile = Bun.file(mdPath);
		if (!(await mdFile.exists())) {
			return null;
		}

		// 1. Markdown テキストを読み込み、独自構文拡張込みの Marked で HTML 断片へ変換
		const rawMd = await mdFile.text();
		const marked = await createMarkdownParser(this.syntaxDir);
		const compiledHtml = marked.parse(rawMd, { async: false });

		// 2. HTML 内に実際に登場したカスタム要素だけを検出し、CSS とともにインライン用文字列へバンドル
		const { cssText, jsTexts } = await buildUsedAssets({
			compiledHtml,
			componentsDir: this.componentsDir,
			entryJs: this.entryJs,
			entryCss: this.entryCss,
			minify,
		});

		// 3. 外部ファイル参照を一切作らず、<style> と <script> として生テキストを組み立てる
		//    IIFE 形式のため type="module" を外し、file:// 直開きでも CORS 制限を受けずに動作させる
		const stylePayload = cssText ? `<style>${cssText}</style>` : '';
		const scriptPayload = jsTexts.map((js) => `<script>${js}</script>`).join('');

		// 4. CSS は <head> 内の #assets へ、JS は本文 DOM が構築された直後の #body 末尾へ注入する
		//    （通常 <script> は即時実行されるため、本文のカスタム要素が DOM に存在した状態で実行させる）
		return new HTMLRewriter()
			.on('template#assets', {
				element(el) {
					el.replace(stylePayload, { html: true });
				},
			})
			.on('template#body', {
				element(el) {
					el.replace(`${compiledHtml}${scriptPayload}`, { html: true });
				},
			})
			.transform(BASE_TEMPLATE);
	}
}
