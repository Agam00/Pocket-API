import { create } from 'zustand';

import { EMPTY_REQUEST, normalizeRequest } from '@/features/http/defaults';
import type { RequestConfig } from '@/features/http/types';
import { paramsFromUrl, urlWithParams } from '@/features/http/urlParams';
import type { Auth, BodyType, Check, HttpMethod, KeyValue } from '@/types/http';

// The request currently open in the Request tab.
// It lives in a global store (not useState in the screen) so other screens can read it or
// replace it, e.g. "tap a History item → load it into the Request tab".

// Where the open request came from, if it was opened from a collection.
// savedJson = the request exactly as saved, to tell if it has been edited since ("dirty").
export type RequestSource = {
  savedRequestId: number;
  name: string;
  collectionId: number;
  collectionName: string;
  savedJson: string;
};

export type RequestOrigin = Omit<RequestSource, 'savedJson'>;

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
  // `origin` only when opened from a collection. History, cURL import etc. pass nothing,
  // so the editor forgets any previous origin (it's a new, unsaved request).
  loadRequest: (request: RequestConfig, origin?: RequestOrigin) => void;
  // After Save/Update: remember this as the saved version (no longer "edited").
  markSaved: (origin: RequestOrigin) => void;
  // "Detach": keep editing, but as a new request.
  forgetSource: () => void;
  reset: () => void;
};

export type RequestState = RequestConfig & { source: RequestSource | null } & RequestActions;

// The fields that are saved, as text: two requests are "the same" if their text is equal.
export function requestKey(request: RequestConfig): string {
  const { method, url, params, headers, bodyType, body, formFields, auth, checks } = request;
  return JSON.stringify({ method, url, params, headers, bodyType, body, formFields, auth, checks });
}

export const useRequestStore = create<RequestState>()((set, get) => ({
  ...EMPTY_REQUEST,
  source: null,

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
  loadRequest: (request, origin) => {
    const normalized = normalizeRequest(request);
    set({
      ...normalized,
      source: origin ? { ...origin, savedJson: requestKey(normalized) } : null,
    });
  },
  markSaved: (origin) =>
    set({ source: { ...origin, savedJson: requestKey(getRequestSnapshotFrom(get())) } }),
  forgetSource: () => set({ source: null }),
  reset: () => set({ ...EMPTY_REQUEST, source: null }),
}));

// Read the request as plain data (no actions), e.g. right before sending.
// getState() reads the store without subscribing, so it never causes a re-render.
export function getRequestSnapshot(): RequestConfig {
  return getRequestSnapshotFrom(useRequestStore.getState());
}

function getRequestSnapshotFrom(state: RequestConfig): RequestConfig {
  const { method, url, params, headers, bodyType, body, formFields, auth, checks } = state;
  return { method, url, params, headers, bodyType, body, formFields, auth, checks };
}

// "Edited" = opened from a collection AND different from the saved version.
// A selector: components re-render only when this true/false actually changes.
export function selectIsEdited(state: RequestState): boolean {
  return state.source !== null && requestKey(state) !== state.source.savedJson;
}
