const SINK = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/;
const USER_SOURCE = /(?:\.value\b|localStorage|sessionStorage|location\.(?:search|hash|href)|document\.cookie|searchParams)/;
const USER_FIELD = /\.(?:name|email|address|phone|title)\b/;
const ESCAPED = /\bescapeHtml\s*\(/;
const TAILWIND_CDN = /cdn\.tailwindcss\.com|unpkg\.com\/tailwindcss|cdn\.jsdelivr\.net\/npm\/tailwindcss/i;
const IMPLEMENTATION_TITLE = /<title>[^<]*—\s*Fixed<\/title>/i;

function sinkStatements(source) {
  return source.split(/;|\n/).filter((line) => SINK.test(line));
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
    if (!/\$\{/.test(statement) && !/\+\s*[A-Za-z_$]/.test(statement)) continue;
    if (ESCAPED.test(statement)) continue;
    if (USER_SOURCE.test(statement) || USER_FIELD.test(statement)) {
      errors.push(`static-sink: ${file} interpolates untrusted data into an HTML sink`);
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
