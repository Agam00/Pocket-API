// Search inside a response body, grep-style: which lines contain the query, and where in
// each line, so the screen can show only those lines with the matches highlighted.

export type Segment = { text: string; match: boolean };
export type LineMatch = { lineNumber: number; segments: Segment[] };

export type TextSearchResult = {
  lines: LineMatch[]; // at most maxLines of them
  matchCount: number; // ALL matches, even in lines not returned
  lineCount: number; // ALL matching lines
  truncated: boolean; // true when more lines matched than were returned
};

// The query is plain text, not a pattern: "a.b(" must find the characters a . b (
// So escape every regex special character before building the RegExp.
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Case-insensitive. A RegExp with the "i" flag is used instead of comparing
// toLowerCase() copies: lower-casing can change a string's LENGTH for some letters
// (e.g. "İ"), which would put the highlights in the wrong place.
export function searchText(text: string, query: string, maxLines = 200): TextSearchResult | null {
  if (query.trim() === '') return null;
  const pattern = new RegExp(escapeRegExp(query), 'gi');

  const lines: LineMatch[] = [];
  let matchCount = 0;
  let lineCount = 0;

  text.split('\n').forEach((line, index) => {
    const segments: Segment[] = [];
    let last = 0;
    for (const match of line.matchAll(pattern)) {
      const start = match.index;
      if (start > last) segments.push({ text: line.slice(last, start), match: false });
      segments.push({ text: match[0], match: true });
      last = start + match[0].length;
    }
    if (segments.length === 0) return; // no match on this line

    if (last < line.length) segments.push({ text: line.slice(last), match: false });
    matchCount += segments.filter((s) => s.match).length;
    lineCount += 1;
    if (lines.length < maxLines) lines.push({ lineNumber: index + 1, segments });
  });

  return { lines, matchCount, lineCount, truncated: lineCount > lines.length };
}
