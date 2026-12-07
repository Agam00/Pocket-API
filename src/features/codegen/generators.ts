import type { ExportOptions, PreparedRequest } from '@/features/codegen/prepareExport';
import { prepareExport } from '@/features/codegen/prepareExport';
import { toCurl } from '@/features/curl/toCurl';
import type { RequestConfig } from '@/features/http/types';

// Step 2 of exporting: "print" a prepared request as code in another language.
// Each generator is a pure function: PreparedRequest in, text out. Easy to test.

// ---------- Small printing helpers ----------

// A string literal that is valid in BOTH JavaScript and Python: JSON's string syntax
// ("...", with \" \\ \n escapes) is accepted by both languages.
export const quote = (text: string): string => JSON.stringify(text);

// Indent every line after the first (for nesting a multi-line value inside other code).
const indentTail = (text: string, spaces: number): string =>
  text.replace(/\n/g, `\n${' '.repeat(spaces)}`);

// { "a": "b" } printed as an object literal, one key per line. JS and Python share this shape.
function headerLines(headers: Record<string, string>, indent: number): string {
  const pad = ' '.repeat(indent);
  return Object.entries(headers)
    .map(([name, value]) => `${pad}${quote(name)}: ${quote(value)},`)
    .join('\n');
}

// A JSON value as a Python literal. JSON and Python look alike, except for
// true/false/null, which are True/False/None in Python. Recursion handles any nesting.
export function pythonLiteral(value: unknown, indent = 0): string {
  const pad = ' '.repeat(indent + 4);
  const end = ' '.repeat(indent);
  if (value === null) return 'None';
  if (value === true) return 'True';
  if (value === false) return 'False';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return quote(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => `${pad}${pythonLiteral(item, indent + 4)},`);
    return `[\n${items.join('\n')}\n${end}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return '{}';
    const items = entries.map(
      ([key, item]) => `${pad}${quote(key)}: ${pythonLiteral(item, indent + 4)},`,
    );
    return `{\n${items.join('\n')}\n${end}}`;
  }
  return 'None'; // undefined / functions can't appear in parsed JSON
}

// ---------- JavaScript: fetch ----------

export function toFetch(req: PreparedRequest): string {
  const options: string[] = [];
  if (req.method !== 'GET') options.push(`  method: ${quote(req.method)},`);
  if (Object.keys(req.headers).length > 0) {
    options.push(`  headers: {\n${headerLines(req.headers, 4)}\n  },`);
  }
  if (req.body !== undefined) {
    // Valid JSON: show it as a real object. Otherwise send the text as it is.
    const body =
      req.json !== undefined
        ? `JSON.stringify(${indentTail(JSON.stringify(req.json, null, 2), 2)})`
        : quote(req.body);
    options.push(`  body: ${body},`);
  }

  const call =
    options.length === 0
      ? `fetch(${quote(req.url)})`
      : `fetch(${quote(req.url)}, {\n${options.join('\n')}\n})`;
  const read = req.json !== undefined || isJsonAccept(req) ? 'json' : 'text';

  return [
    `const response = await ${call};`,
    `const data = await response.${read}();`,
    'console.log(response.status, data);',
  ].join('\n');
}

// ---------- JavaScript: axios ----------

export function toAxios(req: PreparedRequest): string {
  const lines = [`  method: ${quote(req.method.toLowerCase())},`, `  url: ${quote(req.url)},`];
  if (Object.keys(req.headers).length > 0) {
    lines.push(`  headers: {\n${headerLines(req.headers, 4)}\n  },`);
  }
  if (req.body !== undefined) {
    // axios turns an object into JSON by itself.
    const data =
      req.json !== undefined ? indentTail(JSON.stringify(req.json, null, 2), 2) : quote(req.body);
    lines.push(`  data: ${data},`);
  }
  return [
    "import axios from 'axios';",
    '',
    `const response = await axios({\n${lines.join('\n')}\n});`,
    'console.log(response.status, response.data);',
  ].join('\n');
}

// ---------- Python: requests ----------

export function toPython(req: PreparedRequest): string {
  const args = [`    ${quote(req.url)},`];
  if (Object.keys(req.headers).length > 0) {
    args.push(`    headers={\n${headerLines(req.headers, 8)}\n    },`);
  }
  if (req.body !== undefined) {
    // json= sends a dict as JSON; data= sends text as it is.
    args.push(
      req.json !== undefined
        ? `    json=${pythonLiteral(req.json, 4)},`
        : `    data=${quote(req.body)},`,
    );
  }
  return [
    'import requests',
    '',
    // requests has one function per method: requests.get, requests.post, ...
    `response = requests.${req.method.toLowerCase()}(\n${args.join('\n')}\n)`,
    'print(response.status_code)',
    'print(response.text)',
  ].join('\n');
}

function isJsonAccept(req: PreparedRequest): boolean {
  return Object.entries(req.headers).some(
    ([name, value]) => name.toLowerCase() === 'accept' && value.includes('json'),
  );
}

// ---------- All languages, for the export dialog ----------

export const CODE_LANGUAGES = [
  { id: 'curl', label: 'cURL' },
  { id: 'fetch', label: 'JS fetch' },
  { id: 'axios', label: 'JS axios' },
  { id: 'python', label: 'Python' },
] as const;

export type CodeLanguage = (typeof CODE_LANGUAGES)[number]['id'];

export function generateCode(
  language: CodeLanguage,
  config: RequestConfig,
  options: ExportOptions = {},
): string {
  if (language === 'curl') return toCurl(config, options);
  const prepared = prepareExport(config, options);
  if (language === 'fetch') return toFetch(prepared);
  if (language === 'axios') return toAxios(prepared);
  return toPython(prepared);
}
