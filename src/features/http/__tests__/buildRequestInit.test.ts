import { buildRequestInit } from '../buildRequestInit';
import { makeConfig, row } from '../__fixtures__/requests';

describe('buildRequestInit', () => {
  it('sends only enabled headers with a key', () => {
    const { headers } = buildRequestInit(
      makeConfig({ headers: [row('Accept', 'application/json'), row('X-Off', '1', false)] }),
    );
    expect(headers).toEqual({ Accept: 'application/json' });
  });

  it('sends a JSON body with Content-Type application/json', () => {
    const result = buildRequestInit(
      makeConfig({ method: 'POST', bodyType: 'json', body: '{"title":"hi"}' }),
    );
    expect(result.body).toBe('{"title":"hi"}');
    expect(result.headers['Content-Type']).toBe('application/json');
  });

  it("doesn't override a Content-Type the user set (any letter case)", () => {
    const { headers } = buildRequestInit(
      makeConfig({
        method: 'POST',
        bodyType: 'raw',
        body: '<a/>',
        headers: [row('content-type', 'application/xml')],
      }),
    );
    expect(headers).toEqual({ 'content-type': 'application/xml' });
  });

  it('throws invalid-json before sending when the JSON body is broken', () => {
    expect(() =>
      buildRequestInit(makeConfig({ method: 'POST', bodyType: 'json', body: '{bad' })),
    ).toThrow(expect.objectContaining({ kind: 'invalid-json' }));
  });

  it('encodes form fields as x-www-form-urlencoded', () => {
    const result = buildRequestInit(
      makeConfig({
        method: 'POST',
        bodyType: 'form-urlencoded',
        formFields: [row('name', 'Pocket API'), row('city', 'Delhi'), row('off', 'x', false)],
      }),
    );
    expect(result.body).toBe('name=Pocket+API&city=Delhi');
    expect(result.headers['Content-Type']).toBe('application/x-www-form-urlencoded');
  });

  it.each(['GET', 'HEAD'] as const)('never sends a body with %s', (method) => {
    const result = buildRequestInit(makeConfig({ method, bodyType: 'json', body: '{"a":1}' }));
    expect(result.body).toBeUndefined();
    expect(result.headers).toEqual({});
  });

  it('sends no body for an empty JSON editor', () => {
    const result = buildRequestInit(makeConfig({ method: 'POST', bodyType: 'json', body: '  ' }));
    expect(result.body).toBeUndefined();
    expect(result.headers).toEqual({});
  });
});

describe('buildRequestInit — phone keyboards', () => {
  it('fixes curly quotes in a JSON body before checking and sending it', () => {
    const result = buildRequestInit(
      makeConfig({ method: 'POST', bodyType: 'json', body: '{“title”: “hi”}' }),
    );
    expect(result.body).toBe('{"title": "hi"}');
  });
});
