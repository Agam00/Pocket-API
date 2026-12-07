import { NO_AUTH, type KeyValue } from '@/types/http';

import type { RequestConfig } from '../types';

// Small builders so each test only spells out what it cares about.

export function row(key: string, value = '', enabled = true): KeyValue {
  return { id: `id-${key}-${value}`, key, value, enabled };
}

export function makeConfig(overrides: Partial<RequestConfig> = {}): RequestConfig {
  return {
    method: 'GET',
    url: 'https://api.example.com/items',
    params: [],
    headers: [],
    bodyType: 'none',
    body: '',
    formFields: [],
    auth: NO_AUTH,
    checks: [],
    ...overrides,
  };
}
