import { EMPTY_REQUEST } from '@/features/http/defaults';
import type { RequestConfig } from '@/features/http/types';
import { paramsFromUrl } from '@/features/http/urlParams';
import { normalizeSmartQuotes } from '@/features/typing/textHelpers';
import {
  createKeyValue,
  HTTP_METHODS,
  NO_AUTH,
  type HttpMethod,
  type KeyValue,
} from '@/types/http';

import { CurlParseError, tokenize } from './tokenize';

export { CurlParseError };

// Turn a pasted `curl ...` command into a request for the editor.
// Every API doc and every browser ("Copy as cURL") speaks curl, so this saves a LOT of typing.

export type CurlImport = { request: RequestConfig; warnings: string[] };

export function isCurlCommand(text: string): boolean {
  return /^\s*curl(\.exe)?\s/i.test(text);
}

// Flags that take a value (the next word). Long and short names map to one meaning.
const VALUE_FLAGS: Record<string, string> = {
  '-X': 'method',
  '--request': 'method',
  '-H': 'header',
  '--header': 'header',
  '-d': 'data',
  '--data': 'data',
  '--data-raw': 'data',
  '--data-ascii': 'data',
  '--data-binary': 'data',
  '--data-urlencode': 'data-urlencode',
  '--json': 'json',
  '-u': 'user',
  '--user': 'user',
  '-A': 'user-agent',
  '--user-agent': 'user-agent',
  '-e': 'referer',
  '--referer': 'referer',
  '-b': 'cookie',
  '--cookie': 'cookie',
  '-F': 'form',
  '--form': 'form',
  '--form-string': 'form',
  '--url': 'url',
  '--oauth2-bearer': 'bearer',
  // Value flags we don't use, but must skip correctly so their value isn't read as the URL.
  '-o': 'ignore',
  '--output': 'ignore',
  '-m': 'ignore',
  '--max-time': 'ignore',
  '--connect-timeout': 'ignore',
  '-x': 'ignore',
  '--proxy': 'ignore',
  '-w': 'ignore',
  '--write-out': 'ignore',
  '--retry': 'ignore',
  '-E': 'ignore',
  '--cert': 'ignore',
  '--cacert': 'ignore',
  '--key': 'ignore',
  '-T': 'upload',
  '--upload-file': 'upload',
  '-r': 'ignore',
  '--range': 'ignore',
  '--resolve': 'ignore',
  '-c': 'ignore',
  '--cookie-jar': 'ignore',
};

// Flags without a value that change the request. Everything else (-s, -L, -k, -v, --compressed…)
// only changes how the curl program behaves, so we can ignore it.
const BOOLEAN_FLAGS: Record<string, string> = {
  '-G': 'get',
  '--get': 'get',
  '-I': 'head',
  '--head': 'head',
};

function header(key: string, value: string): KeyValue {
  return { ...createKeyValue(), key, value };
}

function findHeader(headers: KeyValue[], name: string): KeyValue | undefined {
  return headers.find((row) => row.key.toLowerCase() === name.toLowerCase());
}

// --data-urlencode "name=value" → name=<encoded value>  ("=value" or "value" → just encoded)
function urlencodeData(value: string): string {
  const eq = value.indexOf('=');
  if (eq === -1) return encodeURIComponent(value);
  const name = value.slice(0, eq);
  return (name ? name + '=' : '') + encodeURIComponent(value.slice(eq + 1));
}

function formFieldsFrom(data: string): KeyValue[] {
  return [...new URLSearchParams(data)].map(([key, value]) => ({
    ...createKeyValue(),
    key,
    value,
  }));
}

function looksLikeJson(text: string): boolean {
  const trimmed = text.trim();
  if (!/^[[{]/.test(trimmed)) return false;
  try {
    JSON.parse(trimmed);
    return true;
  } catch {
    return false;
  }
}

export function parseCurl(command: string): CurlImport {
  // Phone keyboards and chat apps turn ' into ’. Undo that first, or quoting breaks.
  const words = tokenize(normalizeSmartQuotes(command.trim()));
  if (!/^curl(\.exe)?$/i.test(words[0] ?? '')) {
    throw new CurlParseError('This doesn\'t start with "curl".');
  }

  const warnings: string[] = [];
  let url = '';
  let method: string | null = null;
  let useGet = false;
  let head = false;
  const headers: KeyValue[] = [];
  const data: string[] = [];
  let isJsonFlag = false;
  let auth = NO_AUTH;
  let hasForm = false;

  // Read flags one by one. `take()` returns the flag's value (the next word).
  let i = 1;
  const take = (flag: string) => {
    const value = words[++i];
    if (value === undefined) throw new CurlParseError(`${flag} needs a value after it.`);
    return value;
  };

  function handle(kind: string, value: string, flag: string) {
    switch (kind) {
      case 'method':
        method = value.toUpperCase();
        break;
      case 'header': {
        const colon = value.indexOf(':');
        const semi = value.indexOf(';');
        if (colon !== -1) {
          const key = value.slice(0, colon).trim();
          const val = value.slice(colon + 1).trim();
          if (val !== '') headers.push(header(key, val)); // "Name:" in curl REMOVES a header
        } else if (semi !== -1) {
          headers.push(header(value.slice(0, semi).trim(), '')); // "Name;" = empty header
        }
        break;
      }
      case 'data':
        if (value.startsWith('@') && flag !== '--data-raw') {
          warnings.push(
            `Data from a file (${value}) can't be read here. Paste the content in Body.`,
          );
        } else {
          data.push(value);
        }
        break;
      case 'data-urlencode':
        data.push(urlencodeData(value));
        break;
      case 'json':
        data.push(value);
        isJsonFlag = true;
        break;
      case 'user': {
        const colon = value.indexOf(':');
        auth = {
          ...NO_AUTH,
          type: 'basic',
          username: colon === -1 ? value : value.slice(0, colon),
          password: colon === -1 ? '' : value.slice(colon + 1),
        };
        break;
      }
      case 'bearer':
        auth = { ...NO_AUTH, type: 'bearer', token: value };
        break;
      case 'user-agent':
        headers.push(header('User-Agent', value));
        break;
      case 'referer':
        headers.push(header('Referer', value));
        break;
      case 'cookie':
        if (value.includes('=')) headers.push(header('Cookie', value));
        else warnings.push(`Cookie file "${value}" was skipped.`);
        break;
      case 'form':
        hasForm = true;
        break;
      case 'upload':
        warnings.push(`File upload (${flag} ${value}) isn't supported yet.`);
        break;
      case 'url':
        if (!url) url = value;
        break;
    }
  }

  for (; i < words.length; i++) {
    const word = words[i];

    if (word.startsWith('--')) {
      // --flag=value form
      const eq = word.indexOf('=');
      const name = eq === -1 ? word : word.slice(0, eq);
      if (VALUE_FLAGS[name]) {
        handle(VALUE_FLAGS[name], eq === -1 ? take(name) : word.slice(eq + 1), name);
      } else if (BOOLEAN_FLAGS[name] === 'get') useGet = true;
      else if (BOOLEAN_FLAGS[name] === 'head') head = true;
      // any other --flag: curl behaviour only, ignore
    } else if (word.startsWith('-') && word.length > 1) {
      // Short flags: "-H value", "-XPOST" (value attached) or "-sSL" (several in one word).
      const short = word.slice(0, 2);
      if (VALUE_FLAGS[short]) {
        handle(VALUE_FLAGS[short], word.length > 2 ? word.slice(2) : take(short), short);
      } else {
        for (const letter of word.slice(1)) {
          const kind = BOOLEAN_FLAGS[`-${letter}`];
          if (kind === 'get') useGet = true;
          if (kind === 'head') head = true;
        }
      }
    } else if (!url) {
      url = word; // the first plain word is the URL
    } else {
      warnings.push(`Only the first URL is used (skipped ${word}).`);
    }
  }

  if (!url) throw new CurlParseError('No URL found in the command.');
  if (hasForm) warnings.push("Multipart form data (-F) isn't supported yet, so it was skipped.");

  // "Authorization: Bearer xyz" → the Auth tab, where it's easier to see and edit.
  const authorization = findHeader(headers, 'Authorization');
  if (auth.type === 'none' && authorization && /^Bearer\s+/i.test(authorization.value)) {
    auth = { ...NO_AUTH, type: 'bearer', token: authorization.value.replace(/^Bearer\s+/i, '') };
    headers.splice(headers.indexOf(authorization), 1);
  }

  // --json also sets these two headers (unless you set your own).
  if (isJsonFlag) {
    if (!findHeader(headers, 'Content-Type'))
      headers.push(header('Content-Type', 'application/json'));
    if (!findHeader(headers, 'Accept')) headers.push(header('Accept', 'application/json'));
  }

  const dataText = data.join('&'); // several -d values are joined with & (like curl does)
  let request: RequestConfig = { ...EMPTY_REQUEST, headers, auth };

  // -G: the data goes into the URL as query params instead of the body.
  if (useGet && data.length > 0) {
    url += (url.includes('?') ? '&' : '?') + dataText;
  } else if (data.length > 0) {
    const contentType = findHeader(headers, 'Content-Type')?.value.toLowerCase() ?? '';
    if (contentType.includes('json') || (contentType === '' && looksLikeJson(dataText))) {
      request = { ...request, bodyType: 'json', body: prettyJson(dataText) };
    } else if (contentType === '' || contentType.includes('x-www-form-urlencoded')) {
      // curl's default for -d is a form body.
      request = { ...request, bodyType: 'form-urlencoded', formFields: formFieldsFrom(dataText) };
    } else {
      request = { ...request, bodyType: 'raw', body: dataText };
    }
  }

  // Method: -X wins. Otherwise curl uses HEAD for -I, POST when there's a body, else GET.
  const sendsBody = data.length > 0 && !useGet;
  const chosen = (method ?? (head ? 'HEAD' : sendsBody || hasForm ? 'POST' : 'GET')) as string;
  if (!(HTTP_METHODS as readonly string[]).includes(chosen)) {
    throw new CurlParseError(`Method ${chosen} isn't supported.`);
  }

  return {
    request: {
      ...request,
      method: chosen as HttpMethod,
      url,
      params: paramsFromUrl(url, []),
    },
    warnings,
  };
}

function prettyJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text; // not valid JSON: keep it exactly, the Body tab will show the error
  }
}
