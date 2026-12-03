// Text helpers: HTML escaping, text direction, character counts.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

/** Escape text and keep the user's line breaks as <br>. */
export function escLines(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => esc(l.trim()))
    .filter((l, i, all) => l || (i > 0 && i < all.length - 1))
    .join('<br>');
}

/**
 * Plain notes to HTML: a blank line starts a paragraph, "- " lines form a list,
 * single line breaks stay as <br>. Every line is escaped.
 */
export function notesToHtml(value) {
  const blocks = String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((lines) => lines.length);
  return blocks
    .map((lines) =>
      lines.every((l) => l.startsWith('- '))
        ? `<ul>${lines.map((l) => `<li dir="auto">${esc(l.slice(2).trim())}</li>`).join('')}</ul>`
        : `<p dir="auto">${lines.map(esc).join('<br>')}</p>`,
    )
    .join('\n');
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** The primary language subtag, lower case: "pt-BR" -> "pt". */
export function baseLang(lang) {
  return String(lang ?? '').toLowerCase().split('-')[0];
}

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(baseLang(lang)) ? 'rtl' : 'ltr';
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}
