import type { Auth, BodyType, Check, HttpMethod, KeyValue } from '@/types/http';

// Everything the user typed on the Request screen, in one object.
export type RequestConfig = {
  method: HttpMethod;
  url: string;
  params: KeyValue[];
  headers: KeyValue[];
  bodyType: BodyType;
  body: string;
  formFields: KeyValue[];
  auth: Auth;
  checks: Check[];
};

// What we show after a request finishes (any status, including 404 or 500).
export type HttpResponse = {
  status: number;
  statusText: string;
  ok: boolean; // true for 200–299
  url: string; // final URL that was called (params included)
  headers: Record<string, string>;
  contentType: string;
  bodyText: string; // empty for binary responses (images, files)
  isBinary: boolean;
  // First bytes of a binary body (image, PDF...), for the hex view and file-type guess.
  binaryPreview?: Uint8Array;
  durationMs: number;
  sizeBytes: number;
};

// What one Send ended with: a response (any status) or an error (no response).
export type SendOutcome = { response: HttpResponse } | { error: RequestError };

// The ways a request can fail *without* getting a response from the server.
export type RequestErrorKind =
  'invalid-url' | 'invalid-json' | 'unknown-variable' | 'timeout' | 'cancelled' | 'network';

export class RequestError extends Error {
  readonly kind: RequestErrorKind;

  constructor(kind: RequestErrorKind, message: string) {
    super(message);
    this.name = 'RequestError';
    this.kind = kind;
  }
}
