// Small pure helpers that save the user typing. No React here, so they're easy to test.

export type Selection = { start: number; end: number };

// Put `insert` where the cursor is (replacing any selected text). Returns the new text and
// where the cursor should go: right after the inserted text.
export function insertAtSelection(
  text: string,
  selection: Selection,
  insert: string,
): { text: string; cursor: number } {
  const start = Math.min(selection.start, text.length);
  const end = Math.min(Math.max(selection.end, start), text.length);
  return {
    text: text.slice(0, start) + insert + text.slice(end),
    cursor: start + insert.length,
  };
}

const SCHEME = /^[a-z][a-z\d+.-]*:\/\//i;

// The URL quick keys. "https://" always goes at the very start (and only once).
export function applyUrlKey(
  text: string,
  selection: Selection,
  key: string,
): { text: string; cursor: number } {
  if (key === 'https://' || key === 'http://') {
    const withoutScheme = text.replace(SCHEME, '');
    const result = key + withoutScheme;
    return { text: result, cursor: result.length };
  }
  return insertAtSelection(text, selection, key);
}

// Is this clipboard text plausibly a URL? (No spaces, and either a scheme or a dot/colon host.)
export function looksLikeUrl(text: string): boolean {
  const value = text.trim();
  if (value === '' || /\s/.test(value)) return false;
  return SCHEME.test(value) || /^[\w-]+(\.[\w-]+)+/.test(value) || /^localhost(:\d+)?/i.test(value);
}

// Phone keyboards often turn " into “ ” and ' into ‘ ’ ("smart quotes"). JSON only accepts
// straight quotes, so a body typed on a phone fails for no visible reason. Fix them.
export function normalizeSmartQuotes(text: string): string {
  return text.replace(/[“”„‟″]/g, '"').replace(/[‘’‚‛′]/g, "'");
}

// Re-indent JSON nicely, or explain why it isn't valid.
export function formatJson(
  text: string,
): { ok: true; text: string } | { ok: false; error: string } {
  const source = normalizeSmartQuotes(text).trim();
  if (source === '') return { ok: true, text: '' };
  try {
    return { ok: true, text: JSON.stringify(JSON.parse(source), null, 2) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// URL suggestions from recently used URLs.
// Matches that START with what you typed come first (ignoring http(s)://), then ones that
// contain it anywhere. The exact text you already typed isn't suggested.
export function suggestUrls(input: string, recentUrls: string[], max = 5): string[] {
  const query = input.trim().toLowerCase().replace(SCHEME, '');
  if (query === '') return [];

  const startsWith: string[] = [];
  const contains: string[] = [];
  for (const url of recentUrls) {
    const candidate = url.toLowerCase().replace(SCHEME, '');
    if (url.trim().toLowerCase() === input.trim().toLowerCase()) continue;
    if (candidate.startsWith(query)) startsWith.push(url);
    else if (candidate.includes(query)) contains.push(url);
  }
  return [...startsWith, ...contains].slice(0, max);
}
