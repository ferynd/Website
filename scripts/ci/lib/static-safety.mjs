const SINK = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/;
const USER_SOURCE = /(?:\.value\b|localStorage|sessionStorage|location\.(?:search|hash|href)|document\.cookie|searchParams)/g;
const USER_FIELD = /\.(?:name|email|address|phone|title)\b/g;
const TAILWIND_CDN = /cdn\.tailwindcss\.com|unpkg\.com\/tailwindcss|cdn\.jsdelivr\.net\/npm\/tailwindcss/i;
const IMPLEMENTATION_TITLE = /<title>[^<]*—\s*Fixed<\/title>/i;
const CONTINUE_END = /(?:[=+\-*/%?:,.({\[&|!<>]|=>)$/;
const REGEX_PREFIX = /(?:^|[=(:,\[!&|?{};+\-*%~^<>])\s*$/;

function isIdentChar(char) {
  return Boolean(char) && /[A-Za-z0-9_$]/.test(char);
}

function shouldExtractHtml(file, source) {
  return /\.html?$/i.test(file) && /<script[\s>]/i.test(source);
}

function maskHtmlToScripts(source) {
  const n = source.length;
  const keep = new Array(n).fill(false);
  let i = 0;
  while (i < n) {
    if (source.startsWith('<!--', i)) {
      const end = source.indexOf('-->', i + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }
    const open = source.slice(i).match(/^<script\b[^>]*>/i);
    if (open) {
      i += open[0].length;
      const closeAt = source.slice(i).search(/<\/script\s*>/i);
      const end = closeAt === -1 ? n : i + closeAt;
      for (let j = i; j < end; j += 1) keep[j] = true;
      if (closeAt === -1) break;
      const close = source.slice(end).match(/^<\/script\s*>/i);
      i = end + close[0].length;
      continue;
    }
    i += 1;
  }
  let masked = '';
  for (let j = 0; j < n; j += 1) {
    masked += keep[j] || source[j] === '\n' ? source[j] : ' ';
  }
  return masked;
}

function executableSource(file, source) {
  return shouldExtractHtml(file, source) ? maskHtmlToScripts(source) : source;
}

function skipQuoted(source, start, quote) {
  let i = start + 1;
  while (i < source.length) {
    const char = source[i];
    if (char === '\\') {
      i += 2;
      continue;
    }
    if (char === '\n') return i;
    i += 1;
    if (char === quote) return i;
  }
  return i;
}

function skipLineComment(source, start) {
  let i = start;
  while (i < source.length && source[i] !== '\n') i += 1;
  return i;
}

function skipBlockComment(source, start) {
  const end = source.indexOf('*/', start + 2);
  return end === -1 ? source.length : end + 2;
}

function skipRegex(source, start) {
  let i = start + 1;
  let inClass = false;
  while (i < source.length) {
    const char = source[i];
    if (char === '\\') {
      i += 2;
      continue;
    }
    if (char === '\n') return i;
    if (char === '[') inClass = true;
    if (char === ']') inClass = false;
    i += 1;
    if (char === '/' && !inClass) {
      while (i < source.length && /[a-z]/i.test(source[i])) i += 1;
      return i;
    }
  }
  return i;
}

function skipTemplate(source, start) {
  let i = start + 1;
  while (i < source.length) {
    const char = source[i];
    if (char === '\\') {
      i += 2;
      continue;
    }
    if (char === '`') return i + 1;
    if (char === '$' && source[i + 1] === '{') {
      i = skipTemplateExpression(source, i + 2);
      continue;
    }
    i += 1;
  }
  return i;
}

function skipTemplateExpression(source, start) {
  let i = start;
  let depth = 1;
  while (i < source.length && depth > 0) {
    const next = skipLiteralOrComment(source, i);
    if (next !== i) {
      i = next;
      continue;
    }
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') depth -= 1;
    i += 1;
  }
  return i;
}

function skipLiteralOrComment(source, i) {
  const char = source[i];
  const next = source[i + 1];
  if (char === '/' && next === '/') return skipLineComment(source, i);
  if (char === '/' && next === '*') return skipBlockComment(source, i);
  if (char === '\'' || char === '"') return skipQuoted(source, i, char);
  if (char === '`') return skipTemplate(source, i);
  if (char === '/' && REGEX_PREFIX.test(source.slice(Math.max(0, i - 24), i))) return skipRegex(source, i);
  return i;
}

function sinkStatements(source) {
  const statements = [];
  const n = source.length;
  let i = 0;
  let line = 1;

  const advanceTo = (next) => {
    while (i < next && i < n) {
      if (source[i] === '\n') line += 1;
      i += 1;
    }
  };

  const readStatement = (start, startLine) => {
    let cursor = start;
    let cursorLine = startLine;
    let depthParen = 0;
    let depthBrace = 0;
    let depthBracket = 0;
    let mode = 'code';
    let quote = '';
    let literalReturnMode = 'code';
    const templateExprDepth = [];

    const step = () => {
      if (source[cursor] === '\n') cursorLine += 1;
      cursor += 1;
    };

    while (cursor < n) {
      const char = source[cursor];
      const next = source[cursor + 1] ?? '';

      if (mode === 'lineComment') {
        if (char === '\n') mode = literalReturnMode;
        step();
        continue;
      }
      if (mode === 'blockComment') {
        if (char === '*' && next === '/') {
          step();
          step();
          mode = literalReturnMode;
          continue;
        }
        step();
        continue;
      }
      if (mode === 'sq' || mode === 'dq') {
        if (char === '\\') {
          step();
          if (cursor < n) step();
          continue;
        }
        if (char === '\n') {
          mode = literalReturnMode;
          continue;
        }
        step();
        if (char === quote) mode = literalReturnMode;
        continue;
      }
      if (mode === 'tmpl') {
        if (char === '\\') {
          step();
          if (cursor < n) step();
          continue;
        }
        if (char === '`') {
          step();
          mode = templateExprDepth.length ? 'tmplExpr' : 'code';
          continue;
        }
        if (char === '$' && next === '{') {
          step();
          step();
          templateExprDepth.push(1);
          mode = 'tmplExpr';
          continue;
        }
        step();
        continue;
      }
      if (mode === 'regex') {
        if (char === '\\') {
          step();
          if (cursor < n) step();
          continue;
        }
        if (char === '\n') {
          mode = 'code';
          continue;
        }
        step();
        if (char === '[' ) mode = 'regexClass';
        else if (char === '/') {
          while (cursor < n && /[a-z]/i.test(source[cursor])) step();
          mode = 'code';
        }
        continue;
      }
      if (mode === 'regexClass') {
        if (char === '\\') {
          step();
          if (cursor < n) step();
          continue;
        }
        step();
        if (char === ']') mode = 'regex';
        continue;
      }

      if (char === '/' && next === '/') {
        literalReturnMode = mode;
        mode = 'lineComment';
        step();
        continue;
      }
      if (char === '/' && next === '*') {
        literalReturnMode = mode;
        mode = 'blockComment';
        step();
        continue;
      }
      if (char === '\'') {
        literalReturnMode = mode;
        mode = 'sq';
        quote = '\'';
        step();
        continue;
      }
      if (char === '"') {
        literalReturnMode = mode;
        mode = 'dq';
        quote = '"';
        step();
        continue;
      }
      if (char === '`') {
        mode = 'tmpl';
        step();
        continue;
      }
      if (char === '/' && REGEX_PREFIX.test(source.slice(Math.max(0, cursor - 24), cursor))) {
        mode = 'regex';
        step();
        continue;
      }

      if (mode === 'tmplExpr') {
        if (char === '{') templateExprDepth[templateExprDepth.length - 1] += 1;
        if (char === '}') {
          templateExprDepth[templateExprDepth.length - 1] -= 1;
          if (templateExprDepth[templateExprDepth.length - 1] === 0) {
            templateExprDepth.pop();
            step();
            mode = 'tmpl';
            continue;
          }
        }
      }

      if (char === '(') depthParen += 1;
      if (char === ')') depthParen = Math.max(0, depthParen - 1);
      if (char === '{') depthBrace += 1;
      if (char === '}') depthBrace = Math.max(0, depthBrace - 1);
      if (char === '[') depthBracket += 1;
      if (char === ']') depthBracket = Math.max(0, depthBracket - 1);

      const topLevel = mode === 'code' && depthParen === 0 && depthBrace === 0 && depthBracket === 0;
      if (topLevel && char === ';') {
        step();
        return { text: source.slice(start, cursor), line: startLine, end: cursor };
      }
      if (topLevel && char === '\n') {
        const soFar = source.slice(start, cursor).trimEnd();
        if (soFar && !CONTINUE_END.test(soFar)) {
          return { text: soFar, line: startLine, end: cursor };
        }
      }
      step();
    }
    return { text: source.slice(start, cursor), line: startLine, end: cursor };
  };

  while (i < n) {
    const skipped = skipLiteralOrComment(source, i);
    if (skipped !== i) {
      advanceTo(skipped);
      continue;
    }
    const rest = source.slice(i);
    const match = rest.match(SINK);
    if (match && match.index === 0 && !isIdentChar(source[i - 1]) && !isIdentChar(source[i + match[0].length])) {
      const statement = readStatement(i, line);
      statements.push(statement);
      advanceTo(statement.end);
      continue;
    }
    advanceTo(i + 1);
  }
  return statements;
}

function executedSpans(statement) {
  const spans = [];
  let i = 0;
  const n = statement.length;
  let codeStart = 0;

  const flushCode = (end) => {
    if (end > codeStart) spans.push(statement.slice(codeStart, end));
  };

  while (i < n) {
    const char = statement[i];
    const next = statement[i + 1];
    if (char === '/' && next === '/') {
      flushCode(i);
      i = skipLineComment(statement, i);
      codeStart = i;
      continue;
    }
    if (char === '/' && next === '*') {
      flushCode(i);
      i = skipBlockComment(statement, i);
      codeStart = i;
      continue;
    }
    if (char === '\'' || char === '"') {
      flushCode(i);
      i = skipQuoted(statement, i, char);
      codeStart = i;
      continue;
    }
    if (char === '`') {
      flushCode(i);
      i += 1;
      while (i < n) {
        if (statement[i] === '\\') {
          i += 2;
          continue;
        }
        if (statement[i] === '`') {
          i += 1;
          break;
        }
        if (statement[i] === '$' && statement[i + 1] === '{') {
          const exprStart = i + 2;
          const exprEnd = skipTemplateExpression(statement, exprStart);
          spans.push(...executedSpans(statement.slice(exprStart, Math.max(exprStart, exprEnd - 1))));
          i = exprEnd;
          continue;
        }
        i += 1;
      }
      codeStart = i;
      continue;
    }
    if (char === '/' && REGEX_PREFIX.test(statement.slice(Math.max(0, i - 24), i))) {
      flushCode(i);
      i = skipRegex(statement, i);
      codeStart = i;
      continue;
    }
    i += 1;
  }
  flushCode(n);
  return spans;
}

function escapeHtmlRanges(span) {
  const ranges = [];
  const re = /\bescapeHtml\s*\(/g;
  let match;
  while ((match = re.exec(span))) {
    let i = match.index + match[0].length;
    let depth = 1;
    while (i < span.length && depth > 0) {
      const next = skipLiteralOrComment(span, i);
      if (next !== i) {
        i = next;
        continue;
      }
      if (span[i] === '(') depth += 1;
      if (span[i] === ')') depth -= 1;
      i += 1;
    }
    ranges.push([match.index, i]);
  }
  return ranges;
}

function spanHasUnescapedUntrusted(span) {
  const ranges = escapeHtmlRanges(span);
  const covered = (index) => ranges.some(([start, end]) => index >= start && index < end);
  for (const re of [USER_SOURCE, USER_FIELD]) {
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(span))) {
      if (!covered(match.index)) return true;
    }
  }
  return false;
}

function statementHasUnescapedUntrusted(statement) {
  return executedSpans(statement).some(spanHasUnescapedUntrusted);
}

export function staticSinkErrors(file, source) {
  const errors = [];
  const js = executableSource(file, source);
  if (/\beval\s*\(/.test(js) || /\bnew Function\s*\(/.test(js)) {
    errors.push(`static-sink: ${file} uses eval`);
  }
  if (/\bdocument\.write\s*\(/.test(js)) {
    errors.push(`static-sink: ${file} uses document.write`);
  }
  for (const statement of sinkStatements(js)) {
    if (statementHasUnescapedUntrusted(statement.text)) {
      errors.push(`static-sink: ${file}:${statement.line} interpolates untrusted data into an HTML sink`);
    }
  }
  return errors;
}

export function staticPageErrors(file, source, item) {
  const errors = [];
  if (TAILWIND_CDN.test(source)) errors.push(`static-cdn: ${file} loads a Tailwind browser CDN`);
  if (IMPLEMENTATION_TITLE.test(source)) errors.push(`static-title: ${file} still has an implementation-note title`);
  if (item?.backLink) {
    const href = item.backLink.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!new RegExp(`<a\\b[^>]*\\bhref\\s*=\\s*['"]${href}['"]`, 'i').test(source)) {
      errors.push(`back-link: ${file} missing ${item.backLink}`);
    }
  }
  if (item?.externalDependencies) {
    const found = [...source.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)\s*=\s*['"](https?:\/\/[^"'/]+)/gi)].map((match) => match[1]);
    for (const origin of new Set(found)) {
      if (!item.externalDependencies.includes(origin)) {
        errors.push(`external-dep: ${file} loads undeclared ${origin}`);
      }
    }
  }
  errors.push(...staticSinkErrors(file, source));
  return errors;
}

export function inventoryErrors(markdown, manifest) {
  const errors = [];
  for (const item of manifest) {
    if (!markdown.includes(`\`${item.route}\``) && !markdown.includes(item.route)) {
      errors.push(`docs-inventory: missing ${item.route}`);
    }
    if ((item.lifecycle === 'retired' || item.archiveStatus === 'removed') && /catalogue:\s*yes/.test(markdown) === false) {
      // Inventory rows record catalogue: no for retired items; a live listing is a leak.
    }
    if (item.catalogue === false && new RegExp(`\\| ${item.id} \\|.*\\| yes \\|`).test(markdown)) {
      errors.push(`docs-inventory: retired or private ${item.id} listed as catalogued`);
    }
  }
  return errors;
}
