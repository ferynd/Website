const SECRET_PATTERNS = [
  [/Example-Pass-1!/g, '[redacted-password]'],
  [/("password"\s*:\s*")[^"]*(")/gi, '$1[redacted-password]$2'],
  [/(password=)[^&\s"]+/gi, '$1[redacted-password]'],
  [/(Bearer\s+)[A-Za-z0-9._\-]+/g, '$1[redacted-token]'],
  [/("idToken"\s*:\s*")[^"]*(")/g, '$1[redacted-token]$2'],
  [/("refreshToken"\s*:\s*")[^"]*(")/g, '$1[redacted-token]$2'],
  [/("access_token"\s*:\s*")[^"]*(")/g, '$1[redacted-token]$2'],
  [/(authorization:\s*)[^\n\r"]+/gi, '$1[redacted-token]'],
];

export function redactTraceText(source) {
  return SECRET_PATTERNS.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), source);
}

export function traceContainsSecrets(source) {
  return /Example-Pass-1!/.test(source)
    || /"password"\s*:\s*"(?!\[redacted-password\])[^"]+"/.test(source)
    || /Bearer\s+(?!\[redacted-token\])[A-Za-z0-9._\-]{12,}/.test(source);
}
