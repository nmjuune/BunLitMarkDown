import { renderIndexPage, renderArticlePage } from './src/page-generator.js';
import { compileArticleContent, articles } from './src/ssg-helper.js';

const DEV_CSS_TAG = `<link rel="stylesheet" href="/main.css" />`;
const DEV_JS_TAG = `<script type="module" src="/main.js"></script>`;

Bun.serve({
  port: 3480,
  async fetch(req) {
    const url = new URL(req.url);

    try {
      // 1. JS バンドル配信
      if (url.pathname === "/main.js") {
        const res = await Bun.build({
          entrypoints: ["./src/main.js"],
          target: "browser",
        });

        if (!res.success) {
          console.error("❌ JS Build Error:\n", res.logs);
          const errMsg = res.logs.map((l) => l.message).join("\n");
          return new Response(
            `document.body.innerHTML = '<pre style="background:#fee;color:#900;padding:20px;margin:20px;border-radius:8px;">JS Build Error:\\n${errMsg.replace(/'/g, "\\'")}</pre>';`,
            { headers: { "Content-Type": "application/javascript" } }
          );
        }

        return new Response(res.outputs[0], {
          headers: { "Content-Type": "application/javascript" },
        });
      }

      // 2. CSS バンドル配信
      if (url.pathname === "/main.css") {
        const res = await Bun.build({
          entrypoints: ["./src/main.css"],
          target: "browser",
        });

        if (!res.success) {
          console.error("❌ CSS Build Error:\n", res.logs);
          return new Response(`/* CSS Build Error */`, {
            headers: { "Content-Type": "text/css" },
          });
        }

        return new Response(res.outputs[0], {
          headers: { "Content-Type": "text/css" },
        });
      }

      // 3. トップページ（/ または /index.html）
      if (url.pathname === "/" || url.pathname === "/index.html") {
        const html = renderIndexPage({
          articles,
          cssTag: DEV_CSS_TAG,
          jsTag: DEV_JS_TAG,
        });
        return new Response(html, {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }

      // 4. 個別記事ページ（/{id}.html）
      if (url.pathname.endsWith(".html")) {
        const id = url.pathname.slice(1, -5); // "/intro.html" -> "intro"
        const article = articles.find((a) => a.id === id);

        if (article) {
          const { articleHtml, tocItems } = compileArticleContent(article.body);
          const html = renderArticlePage({
            article,
            allArticles: articles,
            articleHtml,
            tocItems,
            cssTag: DEV_CSS_TAG,
            jsTag: DEV_JS_TAG,
          });
          return new Response(html, {
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }
      }

      return new Response("Not Found", { status: 404 });
    } catch (err) {
      console.error("❌ Server Error:", err);
      return new Response(`Server Error: ${err.message}`, { status: 500 });
    }
  },
});

console.log("🚀 Multi-page Dev server running at http://localhost:3480");
