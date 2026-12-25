const SECRET_PATTERNS = [
  [/Example-Pass-1!/g, '[redacted-password]'],
  [/("password"\s*:\s*")[^"]*(")/gi, '$1[redacted-password]$2'],
  [/(\\"password\\"\s*:\s*\\")[^\\"]*(\\")/gi, '$1[redacted-password]$2'],
  [/(password=)[^&\s"]+/gi, '$1[redacted-password]'],
  [/(Bearer\s+)[A-Za-z0-9._\-]+/g, '$1[redacted-token]'],
  [/("(?:idToken|refreshToken|refresh_token|access_token|accessToken)"\s*:\s*")[^"]*(")/g, '$1[redacted-token]$2'],
  [/(\\"(?:idToken|refreshToken|refresh_token|access_token|accessToken)\\"\s*:\s*\\")[^\\"]*(\\")/g, '$1[redacted-token]$2'],
  [/((?:idToken|refreshToken|refresh_token|access_token|accessToken)=)[^&\s"]+/gi, '$1[redacted-token]'],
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
  'refreshtoken',
  'refresh_token',
  'access_token',
  'accesstoken',
  'apikey',
  'api_key',
  'authorization',
  'cookie',
  'set-cookie',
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

function redactJsonValue(value) {
  if (typeof value === 'string') {
    const nested = tryParseJson(value);
    if (nested !== undefined) return JSON.stringify(redactJsonValue(nested));
    return applyRegex(value);
  }
  if (Array.isArray(value)) return value.map(redactJsonValue);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, child] of Object.entries(value)) {
      if (SECRET_KEYS.has(key.toLowerCase()) && typeof child === 'string' && child && !child.startsWith('[redacted-')) {
        out[key] = placeholderFor(key);
      } else {
        out[key] = redactJsonValue(child);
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

function valueContainsSecrets(value) {
  if (typeof value === 'string') {
    if (regexContainsSecrets(value)) return true;
    const nested = tryParseJson(value);
    return nested !== undefined && valueContainsSecrets(nested);
  }
  if (Array.isArray(value)) return value.some(valueContainsSecrets);
  if (value && typeof value === 'object') {
    return Object.entries(value).some(([key, child]) => {
      if (SECRET_KEYS.has(key.toLowerCase()) && typeof child === 'string' && child && !child.startsWith('[redacted-')) {
        return true;
      }
      return valueContainsSecrets(child);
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
    || /"(?:idToken|refreshToken|refresh_token|access_token|accessToken)"\s*:\s*"(?!\[redacted-token\])[^"]+"/.test(source)
    || /\\"(?:idToken|refreshToken|refresh_token|access_token|accessToken)\\"\s*:\s*\\"(?!\[redacted-token\])[^\\"]+\\"/.test(source)
    || /(?:idToken|refreshToken|refresh_token|access_token|accessToken)=(?!\[redacted-token\])[^&\s"]+/i.test(source)
    || /(?:cookie|set-cookie):\s*(?!\[redacted-token\])\S+/i.test(source)
    || /"(?:apiKey|api_key)"\s*:\s*"(?!\[redacted-key\])[^"]+"/.test(source)
    || /\\"(?:apiKey|api_key)\\"\s*:\s*\\"(?!\[redacted-key\])[^\\"]+\\"/.test(source)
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
