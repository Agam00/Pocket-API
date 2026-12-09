import { fills } from '@/theme/tokens';
import { createId } from '@/utils/id';

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const;

// 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS', built from the array above.
export type HttpMethod = (typeof HTTP_METHODS)[number];

// Bright, solid pills with white text (playful UI): one color per method, the same everywhere.
export const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: fills.mint,
  POST: fills.indigo,
  PUT: fills.orange,
  PATCH: fills.purple,
  DELETE: fills.coral,
  HEAD: fills.grey,
  OPTIONS: fills.grey,
};

// One row of a params / headers / form editor.
export type KeyValue = {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
};

export function createKeyValue(): KeyValue {
  return { id: createId(), key: '', value: '', enabled: true };
}

// Multipart (file upload) is added in Phase 6.
export const BODY_TYPES = ['none', 'json', 'raw', 'form-urlencoded'] as const;
export type BodyType = (typeof BODY_TYPES)[number];

// Auth tab. Every field is kept even when another type is selected, so switching
// Bearer → Basic → Bearer doesn't lose what you typed.
export const AUTH_TYPES = ['none', 'bearer', 'basic', 'api-key'] as const;
export type AuthType = (typeof AUTH_TYPES)[number];

export type Auth = {
  type: AuthType;
  token: string; // bearer
  username: string; // basic
  password: string; // basic
  keyName: string; // api-key, e.g. "x-api-key"
  keyValue: string; // api-key
  keyIn: 'header' | 'query'; // api-key: where it goes
};

export const NO_AUTH: Auth = {
  type: 'none',
  token: '',
  username: '',
  password: '',
  keyName: '',
  keyValue: '',
  keyIn: 'header',
};

// Checks (assertions): rules verified against every response, shown as ✅/❌.
//   Status equals 200 · Time less than 1000 (ms) · Header content-type contains json
//   Body contains "ok" · JSON user.id exists
export const CHECK_TARGETS = ['status', 'time', 'header', 'body', 'json'] as const;
export type CheckTarget = (typeof CHECK_TARGETS)[number];

export const CHECK_OPERATORS = [
  'equals',
  'not-equals',
  'contains',
  'less-than',
  'greater-than',
  'exists',
] as const;
export type CheckOperator = (typeof CHECK_OPERATORS)[number];

export type Check = {
  id: string;
  enabled: boolean;
  target: CheckTarget;
  property: string; // header name (header) or path like "data.items[0].id" (json)
  operator: CheckOperator;
  expected: string; // always typed as text; converted when compared
};

export function createCheck(changes: Partial<Omit<Check, 'id'>> = {}): Check {
  return {
    id: createId(),
    enabled: true,
    target: 'status',
    property: '',
    operator: 'equals',
    expected: '200',
    ...changes,
  };
}
