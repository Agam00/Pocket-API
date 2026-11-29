import { createId } from '@/utils/id';

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const;

// 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS', built from the array above.
export type HttpMethod = (typeof HTTP_METHODS)[number];

export const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: '#12B76A',
  POST: '#F79009',
  PUT: '#2E90FA',
  PATCH: '#7A5AF8',
  DELETE: '#F04438',
  HEAD: '#667085',
  OPTIONS: '#667085',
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
