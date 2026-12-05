import { useEffect, useRef, useState } from 'react';

import { sendRequest } from './sendRequest';
import { RequestError, type HttpResponse, type RequestConfig, type SendOutcome } from './types';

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

  // Resolves with the outcome, or null if a newer Send replaced this one.
  async function send(
    config: RequestConfig,
    options: { timeoutMs?: number; variables?: Record<string, string> } = {},
  ): Promise<SendOutcome | null> {
    controllerRef.current?.abort(); // a new Send replaces any request still running
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setResponse(null);
    setError(null);

    let outcome: SendOutcome;
    try {
      const response = await sendRequest(config, {
        signal: controller.signal,
        timeoutMs: options.timeoutMs,
        variables: options.variables,
      });
      outcome = { response };
    } catch (err) {
      outcome = {
        error: err instanceof RequestError ? err : new RequestError('network', String(err)),
      };
    }

    // Only the latest request may touch the state. Older ones were replaced.
    if (controllerRef.current !== controller) return null;

    controllerRef.current = null;
    if ('response' in outcome) setResponse(outcome.response);
    else setError(outcome.error);
    setLoading(false);
    return outcome;
  }

  function cancel() {
    controllerRef.current?.abort();
  }

  // Forget the last response (used by "New request"). Stops a running request too.
  function reset() {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setLoading(false);
    setResponse(null);
    setError(null);
  }

  return { send, cancel, reset, loading, response, error };
}
