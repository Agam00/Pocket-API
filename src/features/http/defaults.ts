import { NO_AUTH } from '@/types/http';

import type { RequestConfig } from './types';

// A blank request: what the Request tab shows after "New request".
export const EMPTY_REQUEST: RequestConfig = {
  method: 'GET',
  url: '',
  params: [],
  headers: [],
  bodyType: 'none',
  body: '',
  formFields: [],
  auth: NO_AUTH,
  checks: [],
};

// Requests saved BEFORE a new field existed don't have it in their JSON (e.g. history from
// before the Auth tab has no `auth`). Filling the gaps with defaults when reading means the
// rest of the app can trust that every field is there, without a database migration.
export function normalizeRequest(stored: Partial<RequestConfig>): RequestConfig {
  return {
    ...EMPTY_REQUEST,
    ...stored,
    auth: { ...NO_AUTH, ...stored.auth },
  };
}

export function parseStoredRequest(json: string): RequestConfig {
  return normalizeRequest(JSON.parse(json) as Partial<RequestConfig>);
}
