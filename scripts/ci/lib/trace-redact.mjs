const SECRET_PATTERNS = [
  [/Example-Pass-1!/g, '[redacted-password]'],
  [/("password"\s*:\s*")[^"]*(")/gi, '$1[redacted-password]$2'],
  [/(password=)[^&\s"]+/gi, '$1[redacted-password]'],
  [/(Bearer\s+)[A-Za-z0-9._\-]+/g, '$1[redacted-token]'],
  [/("(?:idToken|refreshToken|refresh_token|access_token|accessToken)"\s*:\s*")[^"]*(")/g, '$1[redacted-token]$2'],
  [/((?:idToken|refreshToken|refresh_token|access_token|accessToken)=)[^&\s"]+/gi, '$1[redacted-token]'],
  [/(authorization:\s*)[^\n\r"]+/gi, '$1[redacted-token]'],
  [/((?:cookie|set-cookie):\s*)[^\n\r]+/gi, '$1[redacted-token]'],
  [/("(?:apiKey|api_key)"\s*:\s*")[^"]*(")/gi, '$1[redacted-key]$2'],
  [/((?:apiKey|api_key|key)=)[^&\s"]+/gi, '$1[redacted-key]'],
  [/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]'],
];

export function redactTraceText(source) {
  return SECRET_PATTERNS.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), source);
}

export function traceContainsSecrets(source) {
  return /Example-Pass-1!/.test(source)
    || /"password"\s*:\s*"(?!\[redacted-password\])[^"]+"/.test(source)
    || /(?:^|[&?])password=(?!\[redacted-password\])[^&\s"]+/i.test(source)
    || /Bearer\s+(?!\[redacted-token\])[A-Za-z0-9._\-]{12,}/.test(source)
    || /"(?:idToken|refreshToken|refresh_token|access_token|accessToken)"\s*:\s*"(?!\[redacted-token\])[^"]+"/.test(source)
    || /(?:idToken|refreshToken|refresh_token|access_token|accessToken)=(?!\[redacted-token\])[^&\s"]+/i.test(source)
    || /(?:cookie|set-cookie):\s*(?!\[redacted-token\])\S+/i.test(source)
    || /"(?:apiKey|api_key)"\s*:\s*"(?!\[redacted-key\])[^"]+"/.test(source)
    || /AIza[0-9A-Za-z_-]{20,}/.test(source);
}
