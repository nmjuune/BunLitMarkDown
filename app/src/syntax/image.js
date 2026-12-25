// src/syntax/image.js（パス解決を import.meta.dir 基準に修正）
import { readFileSync, existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';

const MARKDOWN_ROOT = resolve(import.meta.dir, '../markdown');

const MIME_TYPES = {
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.webp': 'image/webp',
	'.avif': 'image/avif',
};

export const inlineImageExtension = {
	renderer: {
		image(token) {
			const href = token.href || '';
			const alt = token.text || '';
			const titleAttr = token.title ? ` title="${token.title}"` : '';

			if (/^(https?:)?\/\/|^data:/i.test(href)) {
				return `<img src="${href}" alt="${alt}"${titleAttr} loading="lazy" />`;
			}

			const cleanHref = href.replace(/^(\.\.\/)+|^\.\/|^\//, '');
			const imgPath = resolve(MARKDOWN_ROOT, cleanHref);

			if (existsSync(imgPath)) {
				const ext = extname(imgPath).toLowerCase();

				if (ext === '.svg') {
					const svgRaw = readFileSync(imgPath, 'utf-8');
					return `<figure class="inline-svg" aria-label="${alt}">${svgRaw}</figure>`;
				}

				const mime = MIME_TYPES[ext] || 'application/octet-stream';
				const base64 = readFileSync(imgPath).toString('base64');
				return `<img src="data:${mime};base64,${base64}" alt="${alt}"${titleAttr} loading="lazy" />`;
			}

			console.warn(`[ImageWarning] 画像が見つかりません: ${imgPath}`);
			return `<img src="${href}" alt="${alt}"${titleAttr} />`;
		},
	},
};
