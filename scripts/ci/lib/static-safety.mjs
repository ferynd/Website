const SINK = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/;
const USER_SOURCE = /(?:\.value\b|localStorage|sessionStorage|location\.(?:search|hash|href)|document\.cookie|searchParams)/;
const USER_FIELD = /\.(?:name|email|address|phone|title)\b/;
const ESCAPED = /\bescapeHtml\s*\(/;
const TAILWIND_CDN = /cdn\.tailwindcss\.com|unpkg\.com\/tailwindcss|cdn\.jsdelivr\.net\/npm\/tailwindcss/i;
const IMPLEMENTATION_TITLE = /<title>[^<]*—\s*Fixed<\/title>/i;
const CONTINUE_END = /(?:[=+\-*/%?:,.({\[&|!<>]|=>)$/;

function isIdentChar(char) {
  return Boolean(char) && /[A-Za-z0-9_$]/.test(char);
}

function sinkStatements(source) {
  const statements = [];
  const n = source.length;
  let i = 0;
  let line = 1;

  const peek = (offset = 0) => source[i + offset] ?? '';
  const advance = () => {
    if (source[i] === '\n') line += 1;
    i += 1;
  };

  const skipQuoted = (quote) => {
    advance();
    while (i < n) {
      const char = peek();
      if (char === '\\') {
        advance();
        if (i < n) advance();
        continue;
      }
      advance();
      if (char === quote) return;
    }
  };

  const skipLineComment = () => {
    while (i < n && peek() !== '\n') advance();
  };

  const skipBlockComment = () => {
    advance();
    advance();
    while (i < n) {
      if (peek() === '*' && peek(1) === '/') {
        advance();
        advance();
        return;
      }
      advance();
    }
  };

  const skipTriviaAndLiterals = () => {
    while (i < n) {
      const char = peek();
      const next = peek(1);
      if (char === '/' && next === '/') {
        skipLineComment();
        continue;
      }
      if (char === '/' && next === '*') {
        skipBlockComment();
        continue;
      }
      if (char === '\'' || char === '"') {
        skipQuoted(char);
        continue;
      }
      if (char === '`') {
        skipTemplate();
        continue;
      }
      return;
    }
  };

  const skipTemplate = () => {
    advance();
    while (i < n) {
      const char = peek();
      if (char === '\\') {
        advance();
        if (i < n) advance();
        continue;
      }
      if (char === '`') {
        advance();
        return;
      }
      if (char === '$' && peek(1) === '{') {
        advance();
        advance();
        skipTemplateExpression();
        continue;
      }
      advance();
    }
  };

  const skipTemplateExpression = () => {
    let depth = 1;
    while (i < n && depth > 0) {
      const char = peek();
      const next = peek(1);
      if (char === '/' && next === '/') {
        skipLineComment();
        continue;
      }
      if (char === '/' && next === '*') {
        skipBlockComment();
        continue;
      }
      if (char === '\'' || char === '"') {
        skipQuoted(char);
        continue;
      }
      if (char === '`') {
        skipTemplate();
        continue;
      }
      if (char === '{') depth += 1;
      if (char === '}') depth -= 1;
      advance();
    }
  };

  const readStatement = (start, startLine) => {
    let mode = 'code';
    let quote = '';
    let literalReturnMode = 'code';
    let depthParen = 0;
    let depthBrace = 0;
    let depthBracket = 0;
    const templateExprDepth = [];
    let cursor = start;
    let cursorLine = startLine;

    const at = (offset = 0) => source[cursor + offset] ?? '';
    const step = () => {
      if (source[cursor] === '\n') cursorLine += 1;
      cursor += 1;
    };

    while (cursor < n) {
      const char = at();
      const next = at(1);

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
        return { text: source.slice(start, cursor), line: startLine, end: cursor, endLine: cursorLine };
      }
      if (topLevel && char === '\n') {
        const soFar = source.slice(start, cursor).trimEnd();
        if (soFar && !CONTINUE_END.test(soFar)) {
          return { text: soFar, line: startLine, end: cursor, endLine: cursorLine };
        }
      }
      step();
    }
    return { text: source.slice(start, cursor), line: startLine, end: cursor, endLine: cursorLine };
  };

  while (i < n) {
    skipTriviaAndLiterals();
    if (i >= n) break;

    const rest = source.slice(i);
    const match = rest.match(SINK);
    if (match && match.index === 0 && !isIdentChar(source[i - 1]) && !isIdentChar(source[i + match[0].length])) {
      const statement = readStatement(i, line);
      statements.push(statement);
      while (i < statement.end) advance();
      continue;
    }
    advance();
  }
  return statements;
}

export function staticSinkErrors(file, source) {
  const errors = [];
  if (/\beval\s*\(/.test(source) || /\bnew Function\s*\(/.test(source)) {
    errors.push(`static-sink: ${file} uses eval`);
  }
  if (/\bdocument\.write\s*\(/.test(source)) {
    errors.push(`static-sink: ${file} uses document.write`);
  }
  for (const statement of sinkStatements(source)) {
    if (!/\$\{/.test(statement.text) && !/\+\s*[A-Za-z_$]/.test(statement.text)) continue;
    if (ESCAPED.test(statement.text)) continue;
    if (USER_SOURCE.test(statement.text) || USER_FIELD.test(statement.text)) {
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
