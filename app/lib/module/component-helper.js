// lib/module/component-helper.js
import { resolve } from 'node:path';

/**
 * 変換済み HTML 文字列から、使用されているカスタム要素（ハイフンを含むタグ名）を重複なく抽出する
 * Web Components の仕様上、カスタム要素名には必ずハイフン（-）が含まれるため正規表現で一括検出できる
 *
 * @param {string} html - Markdown からコンパイルされた HTML 文字列
 * @returns {string[]} 抽出されたカスタムタグ名の配列（例: ['layout-html', 'md-tabs', 'theme-toggle']）
 */
function extractUsedComponentTags(html) {
  const tags = new Set();
  for (const match of html.matchAll(/<([a-z][a-z0-9]*-[a-z0-9-]*)/g)) {
    tags.add(match[1]);
  }
  return [...tags];
}

/**
 * HTML に登場したコンポーネントと CSS をビルドし、単一 HTML 埋め込み用の生テキスト { cssText, jsTexts } を返す
 *
 * 【この関数の設計ポイント】
 * 1. 使用コンポーネント限定バンドル:
 *    src/components/ を全件読み込まず、HTML 内に実際に書かれたタグに対応する JS だけを抽出してビルドする。
 * 2. IIFE（即時実行関数）フォーマット出力:
 *    ESM（type="module"）はローカルの HTML ファイルをダブルクリック（file://）で開いた際に
 *    ブラウザの CORS セキュリティ制限でブロックされるため、format: 'iife' で自己完結スクリプト化する。
 *
 * @param {object} params
 * @param {string} params.compiledHtml - Markdown 変換後の HTML 文字列
 * @param {string} params.componentsDir - コンポーネント格納ディレクトリ（例: './src/components'）
 * @param {string} [params.entryJs] - 任意の共通エントリー JS パス
 * @param {string} [params.entryCss] - 共通エントリー CSS パス（例: './src/main.css'）
 * @param {boolean} [params.minify=false] - 出力コードの圧縮有無（本番 build 時は true）
 * @returns {Promise<{ cssText: string, jsTexts: string[] }>}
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

  // 検出されたカスタムタグ名から対応するコンポーネントファイルのパスを解決
  // layout-* タグは layout/ 配下、それ以外は components/ 直下から探す
  for (const tag of usedTags) {
    const relPath = tag.startsWith('layout-')
      ? `layout/${tag.replace(/^layout-/, '')}.js`
      : `${tag}.js`;
    const fullPath = resolve(componentsDir, relPath);

    // 実在するコンポーネントファイルのみをビルド対象に追加（未知のハイフン付きタグは無視）
    if (await Bun.file(fullPath).exists()) {
      jsFiles.push(fullPath);
    }
  }

  // 共通エントリー JS が指定されていれば追加
  if (entryJs) jsFiles.push(resolve(entryJs));

  let cssText = '';
  const jsTexts = [];

  // 1. CSS のバンドル（@import された Open Props や Shoelace テーマ等を1本のテキストに結合）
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

  // 2. 使用コンポーネント JS のバンドル（file:// 直開きでも CORS 制限を受けない IIFE 形式で出力）
  if (jsFiles.length > 0) {
    const jsRes = await Bun.build({
      entrypoints: jsFiles,
      minify,
      target: 'browser',
      format: 'iife',
    });
    if (!jsRes.success) {
      throw new Error(`JS Bundle Error:\n${jsRes.logs.map((l) => l.message).join('\n')}`);
    }
    for (const out of jsRes.outputs) {
      if (!out.path.endsWith('.js')) continue;
      const raw = await out.text();
      // インライン埋め込み時に HTML 側の </script> タグが途中で閉じられる事故を防ぐためエスケープ
      jsTexts.push(raw.replace(/<\/script>/gi, '<\\/script>'));
    }
  }

  return { cssText, jsTexts };
}
