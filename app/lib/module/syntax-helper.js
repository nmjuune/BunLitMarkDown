// lib/module/syntax-helper.js
import { resolve } from 'node:path';
import { Marked } from 'marked';
import markedAlert from 'marked-alert';
import markedKatex from 'marked-katex-extension';
import { gfmHeadingId } from 'marked-gfm-heading-id';

export async function createMarkdownParser(syntaxDir) {
  const extensions = [];
  const otherPlugins = [];
  const glob = new Bun.Glob('*.js');

  for await (const file of glob.scan({ cwd: syntaxDir })) {
    const fullPath = resolve(syntaxDir, file);
    const mod = await import(fullPath);

    for (const exported of Object.values(mod)) {
      const items = Array.isArray(exported) ? exported : [exported];
      for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        if (item.tokenizer) {
          extensions.push(item);
        } else {
          otherPlugins.push(item);
        }
      }
    }
  }

  return new Marked(
    markedAlert(),
    markedKatex({ throwOnError: false }),
    gfmHeadingId(),
    ...otherPlugins,
    { extensions }
  );
}
