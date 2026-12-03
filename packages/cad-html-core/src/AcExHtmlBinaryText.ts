/**
 * Dense text encodings for embedding binary ACEX payloads in UTF-8 HTML.
 *
 * Base85 uses a 25% expansion (4 bytes → 5 chars) versus base64's ~33%, and
 * the alphabet omits characters that break HTML `<script>` text (`<`, `>`, `/`,
 * `&`, quotes, backslash, whitespace).
 */

/** HTML-safe 85-character alphabet (no `< > / & \\ " ' \` space`). */
const BASE85_ALPHABET =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%()*+,-.;=?@[]^_{|}~'

const BASE85_CODES = new Uint8Array(85)
for (let i = 0; i < BASE85_ALPHABET.length; i++) {
  BASE85_CODES[i] = BASE85_ALPHABET.charCodeAt(i)
}

const BASE85_DECODE = new Int16Array(128).fill(-1)
for (let i = 0; i < BASE85_ALPHABET.length; i++) {
  BASE85_DECODE[BASE85_ALPHABET.charCodeAt(i)!] = i
}

/** Decodes the ASCII-only base85 output without per-character string work. */
const ASCII_DECODER =
  typeof TextDecoder === 'undefined' ? null : new TextDecoder('utf-8')

function asciiBytesToString(bytes: Uint8Array): string {
  if (ASCII_DECODER) {
    return ASCII_DECODER.decode(bytes)
  }
  const parts: string[] = []
  for (let i = 0; i < bytes.length; i += 8192) {
    parts.push(
      String.fromCharCode.apply(
        null,
        bytes.subarray(
          i,
          Math.min(i + 8192, bytes.length)
        ) as unknown as number[]
      )
    )
  }
  return parts.join('')
}

/** Text encoding used inside offline HTML `<script>` payload bodies. */
export type AcExHtmlBinaryEncoding = 'base64' | 'base85'

/**
 * Reads the trailing `;base64` / `;base85` token from a script MIME type.
 * Defaults to `base64` for legacy exports that omit the token.
 */
export function acexHtmlParseBinaryEncoding(
  mimeType: string | null | undefined
): AcExHtmlBinaryEncoding {
  const mime = mimeType?.toLowerCase() ?? ''
  if (mime.includes(';base85') || mime.endsWith('base85')) {
    return 'base85'
  }
  return 'base64'
}

/** Encodes bytes with the selected HTML binary text encoding. */
export function acexHtmlBytesToText(
  bytes: Uint8Array,
  encoding: AcExHtmlBinaryEncoding
): string {
  return encoding === 'base85'
    ? acexHtmlBytesToBase85(bytes)
    : uint8ToBase64(bytes)
}

/** Decodes an HTML binary text payload with the selected encoding. */
export function acexHtmlTextToBytes(
  text: string,
  encoding: AcExHtmlBinaryEncoding
): Uint8Array {
  const payload =
    text.length > 0 &&
    (text.charCodeAt(0) <= 32 || text.charCodeAt(text.length - 1) <= 32)
      ? text.trim()
      : text
  return encoding === 'base85'
    ? acexHtmlBase85ToBytes(payload)
    : base64ToUint8(payload)
}

/**
 * Encodes bytes as HTML-safe base85 (pad to 4-byte groups, emit ceil(n·5/4) chars).
 *
 * Writes the ASCII character codes into one byte array and decodes that array
 * once, instead of allocating a digit array and pushing a string per character
 * — the per-group allocation dominated large embedded exports.
 */
export function acexHtmlBytesToBase85(bytes: Uint8Array): string {
  const length = bytes.length
  if (length === 0) return ''

  const groups = Math.ceil(length / 4)
  const out = new Uint8Array(groups * 5)
  let offset = 0
  for (let at = 0; at < length; at += 4) {
    let value: number
    if (at + 4 <= length) {
      value =
        ((bytes[at]! << 24) |
          (bytes[at + 1]! << 16) |
          (bytes[at + 2]! << 8) |
          bytes[at + 3]!) >>>
        0
    } else {
      const b0 = bytes[at] ?? 0
      const b1 = at + 1 < length ? bytes[at + 1]! : 0
      const b2 = at + 2 < length ? bytes[at + 2]! : 0
      value = ((b0 << 24) >>> 0) + (b1 << 16) + (b2 << 8)
    }
    out[offset + 4] = BASE85_CODES[value % 85]!
    value = (value / 85) | 0
    out[offset + 3] = BASE85_CODES[value % 85]!
    value = (value / 85) | 0
    out[offset + 2] = BASE85_CODES[value % 85]!
    value = (value / 85) | 0
    out[offset + 1] = BASE85_CODES[value % 85]!
    value = (value / 85) | 0
    out[offset] = BASE85_CODES[value]!
    offset += 5
  }

  const outLen = Math.ceil((length * 5) / 4)
  return asciiBytesToString(out.subarray(0, outLen))
}

/**
 * Decodes HTML-safe base85 produced by {@link acexHtmlBytesToBase85}.
 *
 * Incomplete final groups are padded with the max digit (Ascii85 `u` rule) so
 * truncating `ceil(n·5/4)` encode chars round-trips the original `n` bytes.
 */
export function acexHtmlBase85ToBytes(text: string): Uint8Array {
  const input = text.replace(/\s+/g, '')
  const length = input.length
  if (length === 0) return new Uint8Array(0)

  const byteLength = Math.floor((length * 4) / 5)
  const padChars = (5 - (length % 5)) % 5
  const totalChars = length + padChars
  const out = new Uint8Array((totalChars / 5) * 4)
  const padDigit = BASE85_ALPHABET.length - 1
  let o = 0

  for (let i = 0; i < totalChars; i += 5) {
    let value = 0
    for (let k = 0; k < 5; k++) {
      const digit =
        i + k < length ? decodeBase85Char(input.charCodeAt(i + k)) : padDigit
      value = value * 85 + digit
    }
    out[o++] = (value >>> 24) & 0xff
    out[o++] = (value >>> 16) & 0xff
    out[o++] = (value >>> 8) & 0xff
    out[o++] = value & 0xff
  }

  return out.subarray(0, byteLength)
}

function decodeBase85Char(code: number): number {
  if (code < 0 || code >= BASE85_DECODE.length) {
    throw new Error('Invalid base85 character')
  }
  const digit = BASE85_DECODE[code]!
  if (digit < 0) {
    throw new Error('Invalid base85 character')
  }
  return digit
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!)
  }
  return btoa(binary)
}

function base64ToUint8(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}
