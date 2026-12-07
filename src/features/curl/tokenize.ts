// Split a shell command into words, the way bash would:
//   curl -H 'Accept: json' "https://x.dev/a b"   →   ['curl', '-H', 'Accept: json', 'https://x.dev/a b']
//
// Rules we follow (enough for every "Copy as cURL" button out there):
//   'single quotes'   everything inside is literal
//   "double quotes"   \" \\ \$ \` are escapes, the rest is literal
//   $'ansi quotes'    \n \t \' \\ \" escapes (Chrome uses these for bodies with newlines)
//   \x                outside quotes: x is literal
//   \ + newline       line continuation (also ^ for Windows cmd, ` for PowerShell)

export class CurlParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CurlParseError';
  }
}

const CONTINUATION = new Set(['\\', '^', '`']);
const ANSI_ESCAPES: Record<string, string> = {
  n: '\n',
  t: '\t',
  r: '\r',
  '\\': '\\',
  "'": "'",
  '"': '"',
};

export function tokenize(input: string): string[] {
  const words: string[] = [];
  let word = '';
  let inWord = false; // true once the current word has started (even if it's '' from "")
  let i = 0;

  const endWord = () => {
    if (inWord) words.push(word);
    word = '';
    inWord = false;
  };

  while (i < input.length) {
    const char = input[i];

    // Whitespace ends the current word.
    if (/\s/.test(char)) {
      endWord();
      i++;
      continue;
    }

    // Line continuation: "\" (or ^ / `) at the start of a word, followed by whitespace.
    // Also covers apps that turned the newline into a space when you pasted.
    if (!inWord && CONTINUATION.has(char) && (i + 1 >= input.length || /\s/.test(input[i + 1]))) {
      i++;
      continue;
    }

    inWord = true;

    if (char === "'") {
      const end = input.indexOf("'", i + 1);
      if (end === -1) throw new CurlParseError("A ' quote is never closed.");
      word += input.slice(i + 1, end);
      i = end + 1;
    } else if (char === '$' && input[i + 1] === "'") {
      i += 2;
      while (i < input.length && input[i] !== "'") {
        if (input[i] === '\\' && i + 1 < input.length) {
          const next = input[i + 1];
          word += ANSI_ESCAPES[next] ?? '\\' + next;
          i += 2;
        } else {
          word += input[i++];
        }
      }
      if (i >= input.length) throw new CurlParseError("A $' quote is never closed.");
      i++;
    } else if (char === '"') {
      i++;
      while (i < input.length && input[i] !== '"') {
        if (input[i] === '\\' && '"\\$`'.includes(input[i + 1] ?? '')) {
          word += input[i + 1];
          i += 2;
        } else {
          word += input[i++];
        }
      }
      if (i >= input.length) throw new CurlParseError('A " quote is never closed.');
      i++;
    } else if (char === '\\' && i + 1 < input.length) {
      word += input[i + 1];
      i += 2;
    } else {
      word += char;
      i++;
    }
  }
  endWord();
  return words;
}
