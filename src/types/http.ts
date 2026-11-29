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
