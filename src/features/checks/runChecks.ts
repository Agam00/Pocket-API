import { resolveText, type Variables } from '@/features/environments/variables';
import type { HttpResponse } from '@/features/http/types';
import type { Check, CheckOperator, CheckTarget } from '@/types/http';

// Checks ("assertions" in testing words) turn "look at the response and judge it" into rules
// the app verifies for you after every Send:   ✅ Status equals 200   ❌ JSON id exists

export type CheckResult = {
  id: string;
  label: string; // "Status equals 200"
  passed: boolean;
  actual: string; // what we really got, to explain a failure: "got 404"
};

// Which operators make sense for each target (the editor only offers these).
export const OPERATORS_FOR: Record<CheckTarget, readonly CheckOperator[]> = {
  status: ['equals', 'not-equals', 'less-than', 'greater-than'],
  time: ['less-than', 'greater-than'],
  header: ['exists', 'equals', 'contains'],
  body: ['contains'],
  json: ['exists', 'equals', 'not-equals', 'contains', 'less-than', 'greater-than'],
};

export const TARGET_LABELS: Record<CheckTarget, string> = {
  status: 'Status',
  time: 'Time (ms)',
  header: 'Header',
  body: 'Body',
  json: 'JSON',
};

export const OPERATOR_LABELS: Record<CheckOperator, string> = {
  equals: 'equals',
  'not-equals': 'not equals',
  contains: 'contains',
  'less-than': '<',
  'greater-than': '>',
  exists: 'exists',
};

// ---------- JSON paths ----------

// "data.items[0].name" → ['data', 'items', '0', 'name']. A leading "$." (JSONPath style) is fine too.
export function parsePath(path: string): string[] {
  const clean = path.trim().replace(/^\$\.?/, '');
  return [...clean.matchAll(/[^.[\]]+/g)].map((match) => match[0]);
}

// Walk into the data one step at a time. `found: false` when any step is missing.
export function getJsonPath(data: unknown, path: string): { found: boolean; value: unknown } {
  let current: unknown = data;
  for (const key of parsePath(path)) {
    if (current === null || typeof current !== 'object') return { found: false, value: undefined };
    // hasOwnProperty: inherited built-ins like "toString" aren't fields of the JSON.
    // (An array's own "length" IS allowed: "items.length > 0" checks a list isn't empty.)
    if (!Object.prototype.hasOwnProperty.call(current, key)) {
      return { found: false, value: undefined };
    }
    current = (current as Record<string, unknown>)[key];
  }
  return { found: true, value: current };
}

// ---------- Comparing ----------

// What a value looks like as text: 1 → "1", true → "true", {a:1} → '{"a":1}', null → "null".
export function asText(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === undefined) return '';
  return JSON.stringify(value);
}

function compare(actual: unknown, operator: CheckOperator, expected: string): boolean {
  switch (operator) {
    case 'exists':
      return true; // reaching here means the value was found
    case 'equals':
      return asText(actual) === expected;
    case 'not-equals':
      return asText(actual) !== expected;
    case 'contains':
      // An array "contains" one of its items; anything else is compared as text.
      return Array.isArray(actual)
        ? actual.some((item) => asText(item) === expected)
        : asText(actual).includes(expected);
    case 'less-than':
    case 'greater-than': {
      const a = Number(actual);
      const b = Number(expected);
      // "abc" < 5 makes no sense: fail rather than guess.
      if (Number.isNaN(a) || Number.isNaN(b) || asText(actual).trim() === '') return false;
      return operator === 'less-than' ? a < b : a > b;
    }
  }
}

// ---------- Describing ----------

export function describeCheck(check: Check): string {
  const op = OPERATOR_LABELS[check.operator];
  const expected = check.operator === 'exists' ? '' : ` ${check.expected}`;
  switch (check.target) {
    case 'status':
      return `Status ${op}${expected}`;
    case 'time':
      return `Time ${op}${expected} ms`;
    case 'header':
      return `Header ${check.property || '?'} ${op}${expected}`;
    case 'body':
      return `Body ${op}${expected}`;
    case 'json':
      return `JSON ${check.property || '?'} ${op}${expected}`;
  }
}

// ---------- Running ----------

function runOne(check: Check, response: HttpResponse, json: { ok: boolean; data: unknown }) {
  const label = describeCheck(check);
  const result = (passed: boolean, actual: string): CheckResult => ({
    id: check.id,
    label,
    passed,
    actual,
  });

  switch (check.target) {
    case 'status':
      return result(
        compare(response.status, check.operator, check.expected),
        `got ${response.status}`,
      );

    case 'time': {
      const ms = Math.round(response.durationMs);
      return result(compare(ms, check.operator, check.expected), `took ${ms} ms`);
    }

    case 'header': {
      // Header names are case-insensitive: "Content-Type" finds "content-type".
      const name = check.property.trim().toLowerCase();
      const entry = Object.entries(response.headers).find(([key]) => key.toLowerCase() === name);
      if (!entry) return result(false, 'header not found');
      return result(compare(entry[1], check.operator, check.expected), `got "${entry[1]}"`);
    }

    case 'body':
      return result(
        compare(response.bodyText, check.operator, check.expected),
        response.bodyText === '' ? 'body is empty' : 'not found in body',
      );

    case 'json': {
      if (!json.ok) return result(false, 'body is not JSON');
      const { found, value } = getJsonPath(json.data, check.property);
      if (!found) return result(false, `${check.property || 'path'} not found`);
      const shown = asText(value);
      return result(
        compare(value, check.operator, check.expected),
        `got ${shown.length > 60 ? shown.slice(0, 60) + '…' : shown}`,
      );
    }
  }
}

// Runs every enabled check against one response. Pure: same input, same output.
export function runChecks(checks: Check[], response: HttpResponse): CheckResult[] {
  const active = checks.filter((check) => check.enabled);
  if (active.length === 0) return [];

  // Parse the body ONCE for all JSON checks, not once per check.
  let json: { ok: boolean; data: unknown } = { ok: false, data: undefined };
  if (active.some((check) => check.target === 'json')) {
    try {
      json = { ok: true, data: JSON.parse(response.bodyText) };
    } catch {
      // stays { ok: false }
    }
  }

  return active.map((check) => runOne(check, response, json));
}

// {{variables}} work in checks too: "JSON user.id equals {{userId}}".
// Unknown variables stay as typed (the check will simply fail and show it).
export function resolveChecks(checks: Check[], variables: Variables): Check[] {
  return checks.map((check) => ({
    ...check,
    property: resolveText(check.property, variables).text,
    expected: resolveText(check.expected, variables).text,
  }));
}

export function summarize(results: CheckResult[]): { passed: number; total: number } {
  return { passed: results.filter((r) => r.passed).length, total: results.length };
}
