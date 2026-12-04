import { useEffect, useRef, useState } from 'react';

import { sendRequest } from './sendRequest';
import { RequestError, type HttpResponse, type RequestConfig } from './types';

// A custom hook: wraps sendRequest with React state so screens stay simple.
export function useSendRequest() {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<HttpResponse | null>(null);
  const [error, setError] = useState<RequestError | null>(null);

  // useRef = a box that survives re-renders but doesn't cause one when it changes.
  // It holds the controller of the request in flight, so cancel() can reach it.
  const controllerRef = useRef<AbortController | null>(null);

  // Cleanup: if the screen goes away mid-request, abort it.
  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  async function send(config: RequestConfig, options: { timeoutMs?: number } = {}) {
    controllerRef.current?.abort(); // a new Send replaces any request still running
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setResponse(null);
    setError(null);

    try {
      const result = await sendRequest(config, {
        signal: controller.signal,
        timeoutMs: options.timeoutMs,
      });
      if (controllerRef.current === controller) setResponse(result);
    } catch (err) {
      if (controllerRef.current === controller) {
        setError(err instanceof RequestError ? err : new RequestError('network', String(err)));
      }
    } finally {
      // Only the latest request may touch the state. Older ones were replaced.
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setLoading(false);
      }
    }
  }

  function cancel() {
    controllerRef.current?.abort();
  }

  return { send, cancel, loading, response, error };
}
