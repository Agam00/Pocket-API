import { create } from 'zustand';

import { EMPTY_REQUEST, normalizeRequest } from '@/features/http/defaults';
import type { RequestConfig } from '@/features/http/types';
import { paramsFromUrl, urlWithParams } from '@/features/http/urlParams';
import type { Auth, BodyType, Check, HttpMethod, KeyValue } from '@/types/http';

// The request currently open in the Request tab.
// It lives in a global store (not useState in the screen) so other screens can read it or
// replace it, e.g. "tap a History item → load it into the Request tab".

type RequestActions = {
  setMethod: (method: HttpMethod) => void;
  setUrl: (url: string) => void;
  setParams: (rows: KeyValue[]) => void;
  setHeaders: (rows: KeyValue[]) => void;
  setBodyType: (bodyType: BodyType) => void;
  setBody: (body: string) => void;
  setFormFields: (rows: KeyValue[]) => void;
  // Partial: change one auth field (e.g. just the token) and keep the others.
  setAuth: (changes: Partial<Auth>) => void;
  setChecks: (checks: Check[]) => void;
  loadRequest: (request: RequestConfig) => void;
  reset: () => void;
};

export type RequestState = RequestConfig & RequestActions;

export const useRequestStore = create<RequestState>()((set) => ({
  ...EMPTY_REQUEST,

  setMethod: (method) => set({ method }),

  // Params ↔ URL sync lives here now: one place, used by every screen.
  setUrl: (url) => set((state) => ({ url, params: paramsFromUrl(url, state.params) })),
  setParams: (params) => set((state) => ({ params, url: urlWithParams(state.url, params) })),

  setHeaders: (headers) => set({ headers }),
  setBodyType: (bodyType) => set({ bodyType }),
  setBody: (body) => set({ body }),
  setFormFields: (formFields) => set({ formFields }),
  setAuth: (changes) => set((state) => ({ auth: { ...state.auth, ...changes } })),
  setChecks: (checks) => set({ checks }),

  // normalizeRequest: older saved requests may miss newer fields (like auth).
  loadRequest: (request) => set(normalizeRequest(request)),
  reset: () => set({ ...EMPTY_REQUEST }),
}));

// Read the request as plain data (no actions), e.g. right before sending.
// getState() reads the store without subscribing, so it never causes a re-render.
export function getRequestSnapshot(): RequestConfig {
  const { method, url, params, headers, bodyType, body, formFields, auth, checks } =
    useRequestStore.getState();
  return { method, url, params, headers, bodyType, body, formFields, auth, checks };
}
