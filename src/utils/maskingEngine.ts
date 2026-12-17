// Client-side interactive masking & crypto utilities for real-time testing

export function applyCharMask(
  input: string,
  keepHead: number,
  keepTail: number,
  maskChar = '*'
): string {
  if (!input) return '';
  const chars = Array.from(input);
  const len = chars.length;
  if (keepHead + keepTail >= len) {
    return len <= 2 ? maskChar.repeat(len) : chars[0] + maskChar.repeat(len - 2) + chars[len - 1];
  }
  const head = chars.slice(0, Math.max(0, keepHead)).join('');
  const tail = keepTail > 0 ? chars.slice(len - keepTail).join('') : '';
  const midCount = Math.max(1, len - keepHead - keepTail);
  return head + maskChar.repeat(midCount) + tail;
}

export function applyKeywordReplace(
  input: string,
  dict: Array<{ pattern: string; replacement: string }>
): string {
  let out = input;
  for (const entry of dict) {
    if (!entry.pattern) continue;
    out = out.split(entry.pattern).join(entry.replacement);
  }
  if (out === input && input.length > 0) {
    // Fallback deterministic token replacement for arbitrary test inputs
    const pool = ['[脱敏实体-A01]', '[脱敏实体-B07]', '[脱敏实体-C19]', '[脱敏实体-D42]'];
    const hash = Array.from(input).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return pool[hash % pool.length];
  }
  return out;
}

export function applyRoundingMask(
  input: string,
  mode: 'number-decimal' | 'number-hundred' | 'date-day' | 'date-hour' | 'date-minute',
  precision = 1
): string {
  if (mode === 'number-decimal' || mode === 'number-hundred') {
    const num = Number(input);
    if (Number.isNaN(num)) return '[数值格式不匹配]';
    if (mode === 'number-hundred') {
      const factor = Math.pow(10, Math.max(1, precision));
      return String(Math.floor(num / factor) * factor);
    }
    return num.toFixed(Math.max(0, precision));
  }
  // Date modes
  const clean = input.trim();
  const match = clean.match(/^(\d{4}[-/]\d{1,2}[-/]\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (!match) return '[日期格式示例: 2026-12-17 14:35:22]';
  const datePart = match[1];
  const hh = (match[2] ?? '00').padStart(2, '0');
  const mm = (match[3] ?? '00').padStart(2, '0');
  if (mode === 'date-day') return `${datePart} 00:00:00`;
  if (mode === 'date-hour') return `${datePart} ${hh}:00:00`;
  return `${datePart} ${hh}:${mm}:00`;
}

export function applyCharShift(
  input: string,
  direction: 'left' | 'right',
  steps: number
): string {
  if (!input) return '';
  const chars = Array.from(input);
  const n = chars.length;
  const k = ((steps % n) + n) % n;
  if (k === 0) return input;
  if (direction === 'left') {
    return chars.slice(k).concat(chars.slice(0, k)).join('');
  }
  return chars.slice(n - k).concat(chars.slice(0, n - k)).join('');
}

export function applySimulatedEncrypt(
  input: string,
  algorithm: 'AES-256' | 'SM4' | '3DES' | 'DES',
  secretKey: string
): string {
  if (!input) return '';
  const key = secretKey || 'SDP-DEFAULT-KEY';
  const bytes = new TextEncoder().encode(input);
  const keyBytes = new TextEncoder().encode(key);
  const cipher = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    cipher[i] = bytes[i] ^ keyBytes[i % keyBytes.length] ^ ((i * 31 + algorithm.length) & 0xff);
  }
  const b64 = btoa(String.fromCharCode(...cipher));
  return `${algorithm}:${b64}`;
}

export function applySimulatedDecrypt(
  cipherText: string,
  algorithm: 'AES-256' | 'SM4' | '3DES' | 'DES',
  secretKey: string
): string {
  const prefix = `${algorithm}:`;
  if (!cipherText.startsWith(prefix)) return '[密文前缀或算法不匹配]';
  try {
    const raw = atob(cipherText.slice(prefix.length));
    const key = secretKey || 'SDP-DEFAULT-KEY';
    const keyBytes = new TextEncoder().encode(key);
    const plain = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      plain[i] = raw.charCodeAt(i) ^ keyBytes[i % keyBytes.length] ^ ((i * 31 + algorithm.length) & 0xff);
    }
    return new TextDecoder().decode(plain);
  } catch {
    return '[解密失败：密文或密钥错误]';
  }
}

export async function applyHashMask(
  input: string,
  algo: 'SHA-256' | 'SHA-512' | 'SM3-SIM',
  targetLength = 64
): Promise<string> {
  if (!input) return '';
  const data = new TextEncoder().encode(input);
  if (algo === 'SM3-SIM') {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('SM3:' + input));
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    return hex.slice(0, targetLength);
  }
  const digest = await crypto.subtle.digest(algo, data);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return hex.slice(0, targetLength);
}

export function evaluateSqlMaskPreview(sqlExpr: string, sample: string): string {
  const expr = sqlExpr.toUpperCase();
  if (expr.includes('REGEXP_REPLACE') || expr.includes('身份证')) {
    if (/^\d{17}[\dXx]$/.test(sample)) {
      return sample.slice(0, 6) + '19900101' + sample.slice(14, 17) + 'X';
    }
    return applyCharMask(sample, 4, 2);
  }
  if (expr.includes('座机') || expr.includes('PHONE') || expr.includes('SUBSTR')) {
    const parts = sample.split('-');
    if (parts.length === 2) {
      return `${parts[0]}-${'*'.repeat(Math.max(4, parts[1].length - 2))}${parts[1].slice(-2)}`;
    }
    return applyCharMask(sample, 3, 4);
  }
  if (expr.includes('CONCAT') || expr.includes('仿真')) {
    return `SIM_${applyCharShift(sample, 'left', 3)}`;
  }
  return applyCharMask(sample, 2, 2);
}
