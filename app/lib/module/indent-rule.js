// lib/module/indent-rule.js

function getLeadingWhitespace(line) {
  const match = line.match(/^[ \t]*/);
  return match ? match[0] : '';
}

export function extractIndentedBlock(lines, baseWs, tagName = 'block') {
  const baseWidth = baseWs.length;
  const bodyLines = [];
  let endLineIdx = 0;
  let inFence = false;

  let indentChar = null;
  let stepSize = null;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. コードブロック（```）内部にいる場合は、閉じの ``` が来るまで無条件で継続
    if (inFence) {
      bodyLines.push(line);
      endLineIdx = i;
      if (/^```/.test(trimmed)) {
        inFence = false;
      }
      continue;
    }

    if (trimmed === '') {
      bodyLines.push('');
      endLineIdx = i;
      continue;
    }

    const ws = getLeadingWhitespace(line);
    const width = ws.length;

    // 親ブロックと同じか浅いインデントに戻ったらブロック終了
    if (width <= baseWidth) {
      if (width === baseWidth && ws !== baseWs) {
        throw new SyntaxError(
          `[IndentError] <${tagName}> の終了位置でスペースとタブが混在しています（行: "${line}"）`
        );
      }
      break;
    }

    // 2. コードブロック（```）の開始判定
    if (/^```/.test(trimmed)) {
      inFence = true;
      bodyLines.push(line);
      endLineIdx = i;
      continue;
    }

    // --- ここから通常のブロック内部の厳格チェック ---
    const relWs = ws.slice(baseWidth);

    if (!ws.startsWith(baseWs)) {
      throw new SyntaxError(
        `[IndentError] <${tagName}> 配下のインデント文字が親と一致しません（行: "${line}"）`
      );
    }

    if (stepSize === null) {
      const hasSpace = relWs.includes(' ');
      const hasTab = relWs.includes('\t');
      if (hasSpace && hasTab) {
        throw new SyntaxError(
          `[IndentError] <${tagName}> の1階層目でスペースとタブが混在しています（行: "${line}"）`
        );
      }
      indentChar = hasTab ? '\t' : ' ';
      stepSize = relWs.length;
    }

    const expectedCharRegex = indentChar === '\t' ? /^\t+$/ : /^ +$/;
    if (!expectedCharRegex.test(relWs)) {
      const charName = indentChar === '\t' ? 'タブ' : '半角スペース';
      throw new SyntaxError(
        `[IndentError] <${tagName}> は${charName}インデントで統一してください（行: "${line}"）`
      );
    }

    if (relWs.length % stepSize !== 0) {
      throw new SyntaxError(
        `[IndentError] <${tagName}> のインデント幅が不正です（基準: ${stepSize}文字単位、実際: ${relWs.length}文字 / 行: "${line}"）`
      );
    }

    bodyLines.push(line);
    endLineIdx = i;
  }

  while (bodyLines.length && bodyLines[bodyLines.length - 1] === '') {
    bodyLines.pop();
  }

  if (bodyLines.length === 0) {
    throw new SyntaxError(`[IndentError] <<< ${tagName} の直下にはインデントされたコンテンツが必要です`);
  }

  const stripLength = baseWidth + (stepSize ?? 1);
  const dedentedBody = bodyLines.map((l) => l.slice(stripLength)).join('\n');

  return { endLineIdx, dedentedBody };
}
