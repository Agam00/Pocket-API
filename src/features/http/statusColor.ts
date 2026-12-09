import { fills } from '@/theme/tokens';

// 2xx mint, 3xx indigo, 4xx orange, 5xx coral. Used by the response panel, History and charts.
export function statusColor(status: number): string {
  if (status >= 500) return fills.coral;
  if (status >= 400) return fills.orange;
  if (status >= 300) return fills.indigo;
  if (status >= 200) return fills.mint;
  return fills.grey; // 1xx / unknown
}

// HTTP/2 and HTTP/3 don't send a reason phrase ("OK", "Not Found"): only the number. So
// `statusText` is often empty. Fill in the standard name for the common codes.
const STATUS_NAMES: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  202: 'Accepted',
  204: 'No Content',
  301: 'Moved Permanently',
  302: 'Found',
  304: 'Not Modified',
  307: 'Temporary Redirect',
  308: 'Permanent Redirect',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  408: 'Request Timeout',
  409: 'Conflict',
  410: 'Gone',
  415: 'Unsupported Media Type',
  422: 'Unprocessable Content',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

// "200 OK". The server's own text wins (it may say something more specific).
export function statusLabel(status: number, statusText = ''): string {
  const name = statusText.trim() || STATUS_NAMES[status];
  return name ? `${status} ${name}` : String(status);
}
