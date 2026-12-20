/**
 * Minimal C# syntax highlighter for the lab code panels: keywords, type names, strings, numbers,
 * comments and method names. It only colours tokens of the small reference programs; it does not
 * parse C#. Deterministic and dependency-free, so it can run in the browser island.
 */
export type TokenKind = 'keyword' | 'type' | 'string' | 'number' | 'comment' | 'method' | 'plain';
export interface Token {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  'using',
  'class',
  'static',
  'void',
  'return',
  'if',
  'else',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'for',
  'foreach',
  'in',
  'while',
  'do',
  'ref',
  'out',
  'new',
  'true',
  'false',
  'public',
  'private',
  'namespace',
  'null',
  'const',
  'readonly',
  'struct',
  'try',
  'catch',
  'throw',
  'checked',
  'unchecked',
  'sizeof',
]);
const TYPES = new Set([
  'int',
  'long',
  'string',
  'bool',
  'double',
  'char',
  'Console',
  'Program',
  'System',
  'byte',
  'short',
  'float',
  'decimal',
  'object',
  'Array',
  'List',
  'Dictionary',
  'Stack',
  'Queue',
  'HashSet',
  'ArrayList',
  'Hashtable',
  'Convert',
  'Student',
  'Course',
  'Point',
  'Collections',
  'Generic',
]);

const TOKEN = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)')|(\b\d+(?:\.\d+)?[mfdML]?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g;

/** Split one line of C# into coloured tokens. Concatenating the token texts gives the line back. */
export function highlightLine(line: string): Token[] {
  const out: Token[] = [];
  const push = (kind: TokenKind, text: string) => {
    const last = out[out.length - 1];
    if (last && last.kind === kind && kind === 'plain') last.text += text;
    else out.push({ kind, text });
  };
  TOKEN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TOKEN.exec(line))) {
    const [text, comment, str, chr, num, word] = m;
    if (comment) push('comment', text);
    else if (str || chr) push('string', text);
    else if (num) push('number', text);
    else if (word) {
      if (KEYWORDS.has(word)) push('keyword', text);
      else if (TYPES.has(word)) push('type', text);
      else if (/^\s*\(/.test(line.slice(TOKEN.lastIndex)) && /^[A-Z]/.test(word)) push('method', text);
      else push('plain', text);
    } else push('plain', text);
  }
  return out;
}
