import { createTestDb } from '@/db/__fixtures__/testDb';
import {
  createCollection,
  listCollections,
  listSavedRequests,
  saveRequest,
} from '@/features/collections/collectionsRepo';
import { createEnvironment, listEnvironments } from '@/features/environments/environmentsRepo';
import { makeConfig, row } from '@/features/http/__fixtures__/requests';
import { NO_AUTH, createCheck } from '@/types/http';

import {
  BACKUP_VERSION,
  backupFileName,
  createBackup,
  parseBackup,
  summarize,
  type BackupData,
} from '../backupFormat';
import { exportAll, importBackup, uniqueName } from '../backupRepo';

const NOW = new Date(Date.UTC(2026, 11, 8, 12));

const sample: BackupData = {
  collections: [
    {
      name: 'Work',
      requests: [
        {
          name: 'Login',
          request: makeConfig({
            method: 'POST',
            url: '{{baseUrl}}/login',
            headers: [row('X-App', 'pocket')],
            bodyType: 'json',
            body: '{"u":"a"}',
            auth: { ...NO_AUTH, type: 'bearer', token: '{{token}}' },
            checks: [createCheck({ target: 'status', operator: 'equals', expected: '200' })],
          }),
        },
      ],
    },
  ],
  environments: [{ name: 'Dev', variables: [row('baseUrl', 'https://dev.a')] }],
};

describe('backup format', () => {
  it('round-trips: create → JSON → parse gives the same data (with new row ids)', () => {
    const parsed = parseBackup(JSON.stringify(createBackup(sample, NOW)));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const strip = (d: BackupData) =>
      JSON.parse(JSON.stringify(d).replace(/"id":"[^"]*"/g, '"id":""'));
    expect(strip(parsed.data)).toEqual(strip(sample));
    // ids are fresh, so imported rows can never clash with existing ones
    expect(parsed.data.environments[0].variables[0].id).not.toBe(
      sample.environments[0].variables[0].id,
    );
  });

  it('names files by the LOCAL date (not UTC)', () => {
    // 1:30 am local time on 8 Dec: in UTC that can still be 7 Dec. The file must say the 8th.
    const earlyMorning = new Date(2026, 11, 8, 1, 30);
    expect(backupFileName('backup', earlyMorning)).toBe('pocket-api-backup-2026-12-08.json');
    expect(backupFileName('environment', earlyMorning)).toBe(
      'pocket-api-environment-2026-12-08.json',
    );
  });

  it('summarizes counts', () => {
    expect(summarize(sample)).toEqual({ collections: 1, requests: 1, environments: 1 });
  });

  it.each([
    ['not JSON', '{oops', "This file isn't valid JSON."],
    ['another app', '{"app":"postman","version":1}', "This isn't a Pocket API backup file."],
    ['a newer version', `{"app":"pocket-api","version":${BACKUP_VERSION + 1}}`, 'newer version'],
    ['empty', '{"app":"pocket-api","version":1,"collections":[],"environments":[]}', 'empty'],
  ])('rejects %s with a clear message', (_case, json, message) => {
    const result = parseBackup(json);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain(message);
  });

  it('cleans hand-edited or broken data instead of trusting it', () => {
    const result = parseBackup(
      JSON.stringify({
        app: 'pocket-api',
        version: 1,
        collections: [
          {
            name: 'Mixed',
            requests: [
              { name: 'ok', request: { method: 'get', url: 'https://a.dev', bodyType: 'weird' } },
              { name: 'bad method', request: { method: 'FETCH', url: 'x' } },
              { name: 'no request' },
              {
                name: 'odd auth',
                request: { url: 'u', auth: { type: 'magic' }, checks: [{ target: 'nope' }] },
              },
            ],
          },
          { name: '   ', requests: [] }, // no name → dropped
          'not an object',
        ],
        environments: [{ name: 'Env', variables: [{ key: 1, value: 'v' }, 'junk'] }],
        extra: 'ignored',
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const [mixed] = result.data.collections;
    expect(result.data.collections).toHaveLength(1);
    expect(mixed.requests.map((r) => r.name)).toEqual(['ok', 'odd auth']); // bad ones dropped
    expect(mixed.requests[0].request.method).toBe('GET'); // normalised case
    expect(mixed.requests[0].request.bodyType).toBe('none'); // unknown → safe default
    expect(mixed.requests[1].request.auth.type).toBe('none'); // unknown auth → none
    expect(mixed.requests[1].request.checks[0].target).toBe('status'); // unknown → default
    expect(result.data.environments[0].variables.map((v) => [v.key, v.value])).toEqual([['', 'v']]);
  });
});

describe('uniqueName', () => {
  it('keeps a free name, else adds (imported), (imported 2)…', () => {
    expect(uniqueName('Dev', new Set(['Prod']))).toBe('Dev');
    expect(uniqueName('Dev', new Set(['dev']))).toBe('Dev (imported)'); // case-insensitive
    expect(uniqueName('Dev', new Set(['Dev', 'Dev (imported)']))).toBe('Dev (imported 2)');
  });
});

describe('export and import (real SQLite)', () => {
  it('exports everything and imports it into an empty app', async () => {
    const source = await createTestDb();
    const work = await createCollection(source, 'Work', 1);
    await saveRequest(source, work, 'First', makeConfig({ url: 'https://a.dev/1' }), 10);
    await saveRequest(source, work, 'Second', makeConfig({ url: 'https://a.dev/2' }), 20);
    await createEnvironment(source, 'Dev', [row('baseUrl', 'https://dev.a')], 1);

    const backup = createBackup(await exportAll(source), NOW);
    const parsed = parseBackup(JSON.stringify(backup));
    if (!parsed.ok) throw new Error(parsed.error);

    const target = await createTestDb();
    expect(await importBackup(target, parsed.data, 100)).toEqual({
      collections: 1,
      requests: 2,
      environments: 1,
    });
    const [collection] = await listCollections(target);
    expect(collection.name).toBe('Work');
    // newest first, same order as in the source app
    expect((await listSavedRequests(target, collection.id)).map((r) => r.name)).toEqual([
      'Second',
      'First',
    ]);
    expect((await listEnvironments(target))[0].variables.map((v) => v.key)).toEqual(['baseUrl']);
  });

  it('keeps existing data and renames clashes', async () => {
    const db = await createTestDb();
    await createCollection(db, 'Work', 1);
    await createEnvironment(db, 'Dev', [], 1);
    await importBackup(db, sample);
    expect((await listCollections(db)).map((c) => c.name).sort()).toEqual([
      'Work',
      'Work (imported)',
    ]);
    expect((await listEnvironments(db)).map((e) => e.name).sort()).toEqual([
      'Dev',
      'Dev (imported)',
    ]);
  });

  it('imports nothing if something fails halfway (one transaction)', async () => {
    const db = await createTestDb();
    const broken: BackupData = {
      collections: [{ name: 'A', requests: [] }],
      // a name that is not a string makes the INSERT fail inside the transaction
      environments: [{ name: null as unknown as string, variables: [] }],
    };
    await expect(importBackup(db, broken)).rejects.toThrow();
    expect(await listCollections(db)).toEqual([]); // collection "A" was rolled back too
  });
});
