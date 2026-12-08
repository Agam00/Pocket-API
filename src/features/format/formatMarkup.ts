// Pretty-print XML or HTML: one tag per line, indented by depth (like JSON's 2 spaces).
//
// Two steps, like the cURL parser (6.1):
//   1. tokenize: split the text into tags, text, comments, CDATA...
//   2. print: walk the tokens, indent on <open>, outdent on </close>.
// It never throws: anything it doesn't understand is printed as it is.

type Token =
  | { kind: 'open'; name: string; text: string }
  | { kind: 'close'; name: string; text: string }
  | { kind: 'self'; text: string } // <br/>, <img ...>, <?xml ?>, <!DOCTYPE>, <!-- -->, CDATA
  | { kind: 'text'; text: string };

// HTML tags that never have a closing tag.
const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);
// Their content is code, not markup: keep it exactly as it is.
const RAW_TEXT_TAGS = new Set(['script', 'style', 'pre', 'textarea']);

function tagName(tag: string): string {
  return (tag.match(/^<\/?\s*([^\s/>]+)/)?.[1] ?? '').toLowerCase();
}

export function tokenizeMarkup(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  // Read up to (and including) `end`; if it's missing, take the rest of the text.
  const readUntil = (end: string) => {
    const stop = source.indexOf(end, i);
    const to = stop === -1 ? source.length : stop + end.length;
    const text = source.slice(i, to);
    i = to;
    return text;
  };

  while (i < source.length) {
    if (source[i] !== '<') {
      const next = source.indexOf('<', i);
      const text = source.slice(i, next === -1 ? source.length : next);
      i = next === -1 ? source.length : next;
      tokens.push({ kind: 'text', text });
      continue;
    }
    // Special blocks can contain ">" inside, so they need their own end marker.
    if (source.startsWith('<!--', i)) tokens.push({ kind: 'self', text: readUntil('-->') });
    else if (source.startsWith('<![CDATA[', i))
      tokens.push({ kind: 'self', text: readUntil(']]>') });
    else if (source.startsWith('<?', i)) tokens.push({ kind: 'self', text: readUntil('?>') });
    else if (source.startsWith('<!', i)) tokens.push({ kind: 'self', text: readUntil('>') });
    else {
      const tag = readUntil('>');
      const name = tagName(tag);
      if (tag.startsWith('</')) tokens.push({ kind: 'close', name, text: tag });
      else if (tag.endsWith('/>') || VOID_TAGS.has(name)) tokens.push({ kind: 'self', text: tag });
      else {
        tokens.push({ kind: 'open', name, text: tag });
        if (RAW_TEXT_TAGS.has(name)) {
          // Everything up to </script> is raw text, even if it contains "<".
          const closeAt = source.toLowerCase().indexOf(`</${name}`, i);
          const end = closeAt === -1 ? source.length : closeAt;
          if (end > i) tokens.push({ kind: 'text', text: source.slice(i, end) });
          i = end;
        }
      }
    }
  }
  return tokens;
}

export function formatMarkup(source: string, indentSize = 2): string {
  const tokens = tokenizeMarkup(source);
  const lines: string[] = [];
  let depth = 0;
  const pad = () => ' '.repeat(Math.max(depth, 0) * indentSize);

  for (let t = 0; t < tokens.length; t++) {
    const token = tokens[t];
    if (token.kind === 'text') {
      const text = token.text.trim();
      if (text) lines.push(pad() + text);
      continue;
    }
    if (token.kind === 'self') {
      lines.push(pad() + token.text.trim());
      continue;
    }
    if (token.kind === 'close') {
      depth -= 1;
      lines.push(pad() + token.text.trim());
      continue;
    }
    // <name>short text</name> stays on ONE line: much easier to read.
    const next = tokens[t + 1];
    const after = tokens[t + 2];
    if (
      next?.kind === 'text' &&
      after?.kind === 'close' &&
      after.name === token.name &&
      !next.text.includes('\n')
    ) {
      lines.push(pad() + token.text.trim() + next.text.trim() + after.text.trim());
      t += 2;
      continue;
    }
    if (after === undefined && next === undefined) {
      lines.push(pad() + token.text.trim()); // unclosed last tag
      continue;
    }
    // <name></name> with nothing inside also stays on one line.
    if (next?.kind === 'close' && next.name === token.name) {
      lines.push(pad() + token.text.trim() + next.text.trim());
      t += 1;
      continue;
    }
    // ...and so does <name>   </name> (only blank space inside counts as empty).
    if (
      next?.kind === 'text' &&
      next.text.trim() === '' &&
      after?.kind === 'close' &&
      after.name === token.name
    ) {
      lines.push(pad() + token.text.trim() + after.text.trim());
      t += 2;
      continue;
    }
    lines.push(pad() + token.text.trim());
    depth += 1;
  }
  return lines.join('\n');
}
