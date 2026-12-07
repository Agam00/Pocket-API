import { prepareExport } from '@/features/codegen/prepareExport';
import { normalizeRequest } from '@/features/http/defaults';

import { REQUEST_TEMPLATES } from '../templates';

describe('request templates', () => {
  it('have unique ids and labels', () => {
    const ids = REQUEST_TEMPLATES.map((t) => t.id);
    const labels = REQUEST_TEMPLATES.map((t) => t.label);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it.each(REQUEST_TEMPLATES.map((t) => [t.label, t] as const))(
    '%s builds a complete request that would really send',
    (_label, template) => {
      const request = template.build();
      expect(normalizeRequest(request)).toEqual(request); // no missing fields
      expect(request.checks.length).toBeGreaterThan(0);

      // Resolve {{token}} like Send would, then build the exact request: must not throw.
      const prepared = prepareExport(request, { variables: { token: 't' } });
      expect(prepared.url).toMatch(/^https:\/\//);
      if (request.bodyType === 'json') expect(prepared.json).toBeDefined(); // valid JSON body
    },
  );

  it('gives fresh row ids every time (rows are never shared between requests)', () => {
    const form = REQUEST_TEMPLATES.find((t) => t.id === 'form-login')!;
    const a = form.build().formFields.map((r) => r.id);
    const b = form.build().formFields.map((r) => r.id);
    expect(a).not.toEqual(b);
  });

  it('keeps the query string and the params rows in sync', () => {
    const q = REQUEST_TEMPLATES.find((t) => t.id === 'query-params')!.build();
    expect(prepareExport(q).url).toBe('https://jsonplaceholder.typicode.com/comments?postId=1');
  });
});
