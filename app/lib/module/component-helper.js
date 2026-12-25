// lib/module/component-helper.js
import { resolve } from 'node:path';

function extractUsedComponentTags(html) {
  const tags = new Set();
  for (const match of html.matchAll(/<([a-z][a-z0-9]*-[a-z0-9-]*)/g)) {
    tags.add(match[1]);
  }
  return [...tags];
}

/**
 * HTML に登場したコンポーネントと CSS をビルドし、生のテキスト { cssText, jsTexts } を返す
 */
export async function buildUsedAssets({
  compiledHtml,
  componentsDir,
  entryJs,
  entryCss,
  minify = false,
}) {
  const usedTags = extractUsedComponentTags(compiledHtml);
  const jsFiles = [];

  for (const tag of usedTags) {
    const relPath = tag.startsWith('layout-')
      ? `layout/${tag.replace(/^layout-/, '')}.js`
      : `${tag}.js`;
    const fullPath = resolve(componentsDir, relPath);

    if (await Bun.file(fullPath).exists()) {
      jsFiles.push(fullPath);
    }
  }

  if (entryJs) jsFiles.push(resolve(entryJs));

  let cssText = '';
  const jsTexts = [];

  if (entryCss) {
    const cssRes = await Bun.build({
      entrypoints: [resolve(entryCss)],
      minify,
      target: 'browser',
    });
    if (!cssRes.success) {
      throw new Error(`CSS Bundle Error:\n${cssRes.logs.map((l) => l.message).join('\n')}`);
    }
    cssText = await cssRes.outputs[0].text();
  }

  if (jsFiles.length > 0) {
    const jsRes = await Bun.build({
      entrypoints: jsFiles,
      minify,
      target: 'browser',
    });
    if (!jsRes.success) {
      throw new Error(`JS Bundle Error:\n${jsRes.logs.map((l) => l.message).join('\n')}`);
    }
    for (const out of jsRes.outputs) {
      if (!out.path.endsWith('.js')) continue;
      const raw = await out.text();
      jsTexts.push(raw.replace(/<\/script>/gi, '<\\/script>'));
    }
  }

  return { cssText, jsTexts };
}
