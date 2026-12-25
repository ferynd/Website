const SECRET_PATTERNS = [
  [/Example-Pass-1!/g, '[redacted-password]'],
  [/("password"\s*:\s*")[^"]*(")/gi, '$1[redacted-password]$2'],
  [/(\\"password\\"\s*:\s*\\")[^\\"]*(\\")/gi, '$1[redacted-password]$2'],
  [/(password=)[^&\s"]+/gi, '$1[redacted-password]'],
  [/(Bearer\s+)[A-Za-z0-9._\-]+/g, '$1[redacted-token]'],
  [/("(?:idToken|id_token|refreshToken|refresh_token|refresh-token|access_token|accessToken|access-token)"\s*:\s*")[^"]*(")/gi, '$1[redacted-token]$2'],
  [/(\\"(?:idToken|id_token|refreshToken|refresh_token|refresh-token|access_token|accessToken|access-token)\\"\s*:\s*\\")[^\\"]*(\\")/gi, '$1[redacted-token]$2'],
  [/((?:idToken|id_token|refreshToken|refresh_token|refresh-token|access_token|accessToken|access-token)=)[^&\s"]+/gi, '$1[redacted-token]'],
  [/(authorization:\s*)[^\n\r"]+/gi, '$1[redacted-token]'],
  [/((?:cookie|set-cookie):\s*)[^\n\r]+/gi, '$1[redacted-token]'],
  [/("(?:apiKey|api_key)"\s*:\s*")[^"]*(")/gi, '$1[redacted-key]$2'],
  [/(\\"(?:apiKey|api_key)\\"\s*:\s*\\")[^\\"]*(\\")/gi, '$1[redacted-key]$2'],
  [/((?:apiKey|api_key|key)=)[^&\s"]+/gi, '$1[redacted-key]'],
  [/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]'],
];

const SECRET_KEYS = new Set([
  'password',
  'idtoken',
  'id_token',
  'refreshtoken',
  'refresh_token',
  'refresh-token',
  'access_token',
  'accesstoken',
  'access-token',
  'apikey',
  'api_key',
  'authorization',
  'cookie',
  'set-cookie',
]);

const HAR_SECRET_NAMES = new Set([
  ...SECRET_KEYS,
  'key',
  'id_token',
  'refresh-token',
  'access-token',
  'proxy-authorization',
  'x-api-key',
  'x-goog-api-key',
  'api-key',
]);
const COOKIE_RECORD_FIELDS = ['domain', 'path', 'expires', 'httpOnly', 'secure', 'sameSite', 'expirationDate'];
const COOKIE_COLLECTIONS = new Set(['cookies', 'cookie']);
const NAME_VALUE_COLLECTIONS = new Set([
  'headers',
  'requestheaders',
  'responseheaders',
  'extrahttpheaders',
  'cookies',
  'cookie',
  'querystring',
  'params',
  'formdata',
  'multipartdata',
]);

function applyRegex(source) {
  return SECRET_PATTERNS.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), source);
}

function placeholderFor(key) {
  const normalized = key.toLowerCase();
  if (normalized === 'password') return '[redacted-password]';
  if (normalized.includes('key')) return '[redacted-key]';
  return '[redacted-token]';
}

function tryParseJson(text) {
  const trimmed = text.trim();
  if (!trimmed || (trimmed[0] !== '{' && trimmed[0] !== '[')) return undefined;
  try {
    return JSON.parse(trimmed);
  } catch {
    return undefined;
  }
}

function isHarRecord(value) {
  return Boolean(
    value
    && typeof value === 'object'
    && !Array.isArray(value)
    && typeof value.name === 'string'
    && Object.prototype.hasOwnProperty.call(value, 'value'),
  );
}

function isCookieRecord(value) {
  return isHarRecord(value) && COOKIE_RECORD_FIELDS.some((field) => field in value);
}

function parentName(parentKey) {
  return (parentKey || '').toLowerCase();
}

function isCookieCollection(parentKey) {
  return COOKIE_COLLECTIONS.has(parentName(parentKey));
}

function isNameValueCollection(parentKey) {
  return NAME_VALUE_COLLECTIONS.has(parentName(parentKey));
}

function shouldRedactHarValue(record, parentKey) {
  if (isCookieCollection(parentKey)) return true;
  if (isCookieRecord(record)) return true;
  return HAR_SECRET_NAMES.has(record.name.toLowerCase());
}

function harPlaceholder(record, parentKey) {
  if (isCookieCollection(parentKey) || isCookieRecord(record)) return '[redacted-token]';
  return placeholderFor(record.name);
}

function redactSecretString(value, key) {
  if (!value || value.startsWith('[redacted-')) return value;
  return placeholderFor(key);
}

function isNameValueTuple(value) {
  return Array.isArray(value)
    && value.length >= 2
    && typeof value[0] === 'string'
    && typeof value[1] === 'string';
}

function shouldRedactTuple(tuple, parentKey) {
  if (isCookieCollection(parentKey)) return true;
  return HAR_SECRET_NAMES.has(tuple[0].toLowerCase());
}

function redactHarValue(record, parentKey) {
  const child = record.value;
  if (typeof child === 'string') {
    if (!child || child.startsWith('[redacted-')) return child;
    return harPlaceholder(record, parentKey);
  }
  return redactJsonValue(child, 'value');
}

function redactJsonValue(value, parentKey) {
  if (typeof value === 'string') {
    const nested = tryParseJson(value);
    if (nested !== undefined) return JSON.stringify(redactJsonValue(nested));
    return applyRegex(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => {
      if (isNameValueCollection(parentKey) && isNameValueTuple(item) && shouldRedactTuple(item, parentKey)) {
        return [item[0], redactSecretString(item[1], isCookieCollection(parentKey) ? 'cookie' : item[0]), ...item.slice(2)];
      }
      return redactJsonValue(item, parentKey);
    });
  }
  if (value && typeof value === 'object') {
    const out = {};
    const redactHar = isHarRecord(value) && shouldRedactHarValue(value, parentKey);
    const redactCookieMap = isCookieCollection(parentKey) && !isHarRecord(value);
    for (const [key, child] of Object.entries(value)) {
      if (redactHar && key === 'value') {
        out[key] = redactHarValue(value, parentKey);
      } else if (SECRET_KEYS.has(key.toLowerCase()) && typeof child === 'string' && child && !child.startsWith('[redacted-')) {
        out[key] = placeholderFor(key);
      } else if (redactCookieMap && typeof child === 'string') {
        out[key] = redactSecretString(child, 'cookie');
      } else {
        out[key] = redactJsonValue(child, key);
      }
    }
    return out;
  }
  return value;
}

function redactStructured(source) {
  const parsed = tryParseJson(source);
  if (parsed !== undefined) return JSON.stringify(redactJsonValue(parsed));
  const lines = source.split('\n');
  if (lines.length > 1 && lines.every((line) => !line.trim() || tryParseJson(line) !== undefined)) {
    return lines.map((line) => (line.trim() ? JSON.stringify(redactJsonValue(JSON.parse(line))) : line)).join('\n');
  }
  return null;
}

function harValueContainsSecrets(record, parentKey) {
  if (!shouldRedactHarValue(record, parentKey)) return false;
  const child = record.value;
  if (typeof child === 'string') return Boolean(child) && !child.startsWith('[redacted-');
  return valueContainsSecrets(child, 'value');
}

function valueContainsSecrets(value, parentKey) {
  if (typeof value === 'string') {
    if (regexContainsSecrets(value)) return true;
    const nested = tryParseJson(value);
    return nested !== undefined && valueContainsSecrets(nested);
  }
  if (Array.isArray(value)) {
    return value.some((item) => {
      if (isNameValueCollection(parentKey) && isNameValueTuple(item) && shouldRedactTuple(item, parentKey)) {
        return Boolean(item[1]) && !item[1].startsWith('[redacted-');
      }
      return valueContainsSecrets(item, parentKey);
    });
  }
  if (value && typeof value === 'object') {
    if (isHarRecord(value) && harValueContainsSecrets(value, parentKey)) return true;
    const cookieMap = isCookieCollection(parentKey) && !isHarRecord(value);
    return Object.entries(value).some(([key, child]) => {
      if (SECRET_KEYS.has(key.toLowerCase()) && typeof child === 'string' && child && !child.startsWith('[redacted-')) {
        return true;
      }
      if (cookieMap && typeof child === 'string' && child && !child.startsWith('[redacted-')) {
        return true;
      }
      return valueContainsSecrets(child, key);
    });
  }
  return false;
}

function regexContainsSecrets(source) {
  return /Example-Pass-1!/.test(source)
    || /"password"\s*:\s*"(?!\[redacted-password\])[^"]+"/.test(source)
    || /\\"password\\"\s*:\s*\\"(?!\[redacted-password\])[^\\"]+\\"/.test(source)
    || /(?:^|[&?])password=(?!\[redacted-password\])[^&\s"]+/i.test(source)
    || /Bearer\s+(?!\[redacted-token\])[A-Za-z0-9._\-]{12,}/.test(source)
    || /"(?:idToken|id_token|refreshToken|refresh_token|refresh-token|access_token|accessToken|access-token)"\s*:\s*"(?!\[redacted-token\])[^"]+"/i.test(source)
    || /\\"(?:idToken|id_token|refreshToken|refresh_token|refresh-token|access_token|accessToken|access-token)\\"\s*:\s*\\"(?!\[redacted-token\])[^\\"]+\\"/i.test(source)
    || /(?:idToken|id_token|refreshToken|refresh_token|refresh-token|access_token|accessToken|access-token)=(?!\[redacted-token\])[^&\s"]+/i.test(source)
    || /(?:cookie|set-cookie):\s*(?!\[redacted-token\])\S+/i.test(source)
    || /"(?:apiKey|api_key)"\s*:\s*"(?!\[redacted-key\])[^"]+"/.test(source)
    || /\\"(?:apiKey|api_key)\\"\s*:\s*\\"(?!\[redacted-key\])[^\\"]+\\"/.test(source)
    || /"name"\s*:\s*"(?:cookie|set-cookie|authorization|proxy-authorization|password|idToken|id_token|refreshToken|refresh_token|access_token|accessToken|apiKey|api_key|key|x-api-key|x-goog-api-key)"\s*,\s*"value"\s*:\s*"(?!\[redacted-)[^"]+"/i.test(source)
    || /"value"\s*:\s*"(?!\[redacted-)[^"]+"\s*,\s*"name"\s*:\s*"(?:cookie|set-cookie|authorization|proxy-authorization|password|idToken|id_token|refreshToken|refresh_token|access_token|accessToken|apiKey|api_key|key|x-api-key|x-goog-api-key)"/i.test(source)
    || /AIza[0-9A-Za-z_-]{20,}/.test(source);
}

export function redactTraceText(source) {
  const structured = redactStructured(source);
  return applyRegex(structured ?? source);
}

export function traceContainsSecrets(source) {
  if (regexContainsSecrets(source)) return true;
  const parsed = tryParseJson(source);
  if (parsed !== undefined) return valueContainsSecrets(parsed);
  const lines = source.split('\n');
  if (lines.length > 1 && lines.every((line) => !line.trim() || tryParseJson(line) !== undefined)) {
    return lines.some((line) => line.trim() && valueContainsSecrets(JSON.parse(line)));
  }
  return false;
}
