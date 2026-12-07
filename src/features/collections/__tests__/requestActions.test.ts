import { createTestDb } from '@/db/__fixtures__/testDb';
import { makeConfig } from '@/features/http/__fixtures__/requests';

import {
  MAX_NAME_LENGTH,
  copyName,
  createCollection,
  deleteCollection,
  duplicateSavedRequest,
  listCollections,
  listSavedRequests,
  moveSavedRequest,
  renameSavedRequest,
  saveRequest,
  updateSavedRequest,
} from '../collectionsRepo';

// These tests run against a REAL in-memory SQLite database (see db/__fixtures__/testDb.ts).

describe('copyName', () => {
  it.each([
    ['Login', 'Login (copy)'],
    ['Login (copy)', 'Login (copy 2)'],
    ['Login (copy 2)', 'Login (copy 3)'],
    ['Login (copy 9)', 'Login (copy 10)'],
    ['(copy)', '(copy) (copy)'], // no base name before " (copy)": treat it as a normal name
  ])('%s → %s', (name, expected) => {
    expect(copyName(name)).toBe(expected);
  });

  it('never goes over the max length, keeping the suffix', () => {
    const copy = copyName('x'.repeat(MAX_NAME_LENGTH));
    expect(copy).toHaveLength(MAX_NAME_LENGTH);
    expect(copy.endsWith(' (copy)')).toBe(true);
  });
});

async function setup() {
  const db = await createTestDb();
  const work = await createCollection(db, 'Work', 1);
  const home = await createCollection(db, 'Home', 2);
  const login = await saveRequest(
    db,
    work,
    'Login',
    makeConfig({ method: 'POST', url: 'https://a.dev/login' }),
    10,
  );
  return { db, work, home, login };
}

describe('renameSavedRequest', () => {
  it('changes only the name (trimmed)', async () => {
    const { db, work, login } = await setup();
    await renameSavedRequest(db, login, '  Sign in  ');
    const [saved] = await listSavedRequests(db, work);
    expect(saved).toMatchObject({ id: login, name: 'Sign in' });
    expect(saved.request.url).toBe('https://a.dev/login');
  });
});

describe('duplicateSavedRequest', () => {
  it('creates a copy in the same collection with the same request', async () => {
    const { db, work, login } = await setup();
    const copyId = await duplicateSavedRequest(db, login, 20);

    const requests = await listSavedRequests(db, work); // newest first
    expect(requests.map((r) => [r.id, r.name])).toEqual([
      [copyId, 'Login (copy)'],
      [login, 'Login'],
    ]);
    expect(requests[0].request).toEqual(requests[1].request);
  });

  it('numbers copies of copies', async () => {
    const { db, work, login } = await setup();
    const copy = await duplicateSavedRequest(db, login, 20);
    await duplicateSavedRequest(db, copy!, 30);
    const names = (await listSavedRequests(db, work)).map((r) => r.name);
    expect(names).toEqual(['Login (copy 2)', 'Login (copy)', 'Login']);
  });

  it('returns null for a request that no longer exists', async () => {
    const { db } = await setup();
    expect(await duplicateSavedRequest(db, 999)).toBeNull();
  });
});

describe('moveSavedRequest', () => {
  it('moves the request and updates both counts', async () => {
    const { db, work, home, login } = await setup();
    await moveSavedRequest(db, login, home);

    expect(await listSavedRequests(db, work)).toEqual([]);
    expect((await listSavedRequests(db, home)).map((r) => r.name)).toEqual(['Login']);
    const counts = (await listCollections(db)).map((c) => [c.name, c.requestCount]);
    expect(counts).toEqual([
      ['Home', 1],
      ['Work', 0],
    ]);
  });

  it('is refused by the foreign key for a collection that does not exist', async () => {
    const { db, login } = await setup();
    await expect(moveSavedRequest(db, login, 999)).rejects.toThrow(/FOREIGN KEY/);
  });

  it('a moved request is deleted with its NEW collection (cascade)', async () => {
    const { db, work, home, login } = await setup();
    await moveSavedRequest(db, login, home);
    await deleteCollection(db, work); // old collection: the request survives
    expect(await listSavedRequests(db, home)).toHaveLength(1);
    await deleteCollection(db, home); // new collection: the request goes with it
    expect(await listSavedRequests(db, home)).toEqual([]);
  });
});

describe('updateSavedRequest', () => {
  it('overwrites the request, keeping id, name and collection', async () => {
    const { db, work, login } = await setup();
    const changed = makeConfig({ method: 'PUT', url: 'https://a.dev/login/v2' });
    expect(await updateSavedRequest(db, login, changed)).toBe(true);
    const [saved] = await listSavedRequests(db, work);
    expect(saved).toMatchObject({ id: login, name: 'Login', collectionId: work });
    expect(saved.request).toEqual(changed);
  });

  it('returns false when the request no longer exists', async () => {
    const { db } = await setup();
    expect(await updateSavedRequest(db, 999, makeConfig())).toBe(false);
  });
});
