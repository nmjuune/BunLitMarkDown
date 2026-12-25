import { mkdir, rm } from "node:fs/promises";
import { renderIndexPage, renderArticlePage } from '../src/page-generator.js';
import { compileArticleContent, articles } from '../src/ssg-helper.js';

// 1. JS と CSS をメモリ上でバンドル
const result = await Bun.build({
  entrypoints: ["./src/main.js", "./src/main.css"],
  minify: true,
  target: "browser",
});

if (!result.success) {
  console.error("Build failed:", result.logs);
  process.exit(1);
}

// 2. バンドルされた JS と CSS を Base64 Data URL タグに変換
let jsBase64 = "";
let cssBase64 = "";

for (const output of result.outputs) {
  const buffer = Buffer.from(await output.arrayBuffer());
  if (output.path.endsWith(".js")) {
    jsBase64 = buffer.toString("base64");
  } else if (output.path.endsWith(".css")) {
    cssBase64 = buffer.toString("base64");
  }
}

const PROD_CSS_TAG = `<link rel="stylesheet" href="data:text/css;base64,${cssBase64}" />`;
const PROD_JS_TAG = `<script type="module" src="data:text/javascript;base64,${jsBase64}"></script>`;

// 3. dist ディレクトリをクリーンアップして再作成
await rm("./dist", { recursive: true, force: true });
await mkdir("./dist", { recursive: true });

// 4. トップページ（dist/index.html）を出力
const indexHtml = renderIndexPage({
  articles,
  cssTag: PROD_CSS_TAG,
  jsTag: PROD_JS_TAG,
});
await Bun.write("./dist/index.html", indexHtml);
console.log("✅ Built: dist/index.html");

// 5. 各記事ページ（dist/{id}.html）を出力
for (const article of articles) {
  const { articleHtml, tocItems } = compileArticleContent(article.body);
  const pageHtml = renderArticlePage({
    article,
    allArticles: articles,
    articleHtml,
    tocItems,
    cssTag: PROD_CSS_TAG,
    jsTag: PROD_JS_TAG,
  });
  await Bun.write(`./dist/${article.id}.html`, pageHtml);
  console.log(`✅ Built: dist/${article.id}.html`);
}

console.log("🎉 All static pages built successfully!");
