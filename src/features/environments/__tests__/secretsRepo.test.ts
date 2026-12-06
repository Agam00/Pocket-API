import * as SecureStore from 'expo-secure-store';

import { deleteSecrets, loadSecrets, saveSecrets, secretsKey } from '../secretsRepo';
import { row } from '@/features/http/__fixtures__/requests';

// SecureStore is native code; in Jest we replace it with an in-memory Map.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => void store.set(key, value)),
    deleteItemAsync: jest.fn(async (key: string) => void store.delete(key)),
  };
});

describe('secretsRepo', () => {
  it('uses a key with only allowed characters', () => {
    expect(secretsKey(12)).toMatch(/^[\w.-]+$/);
  });

  it('returns [] when nothing is saved', async () => {
    expect(await loadSecrets(1)).toEqual([]);
  });

  it('saves and loads rows, dropping rows with no key', async () => {
    await saveSecrets(2, [row('token', 'abc'), row('', 'junk')]);
    expect(await loadSecrets(2)).toEqual([row('token', 'abc')]);
  });

  it('deletes the entry when every row is removed', async () => {
    await saveSecrets(3, [row('token', 'abc')]);
    await saveSecrets(3, []);
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(secretsKey(3));
    expect(await loadSecrets(3)).toEqual([]);
  });

  it('deleteSecrets removes them', async () => {
    await saveSecrets(4, [row('token', 'abc')]);
    await deleteSecrets(4);
    expect(await loadSecrets(4)).toEqual([]);
  });
});
