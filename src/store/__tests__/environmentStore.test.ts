import { row } from '@/features/http/__fixtures__/requests';

import { useEnvironmentStore } from '../environmentStore';

const env = (variables = [row('baseUrl', 'https://dev'), row('token', 'plain')]) => ({
  id: 1,
  name: 'Dev',
  variables,
  createdAt: 0,
});

describe('environmentStore', () => {
  beforeEach(() => useEnvironmentStore.getState().setActive(null));

  it('merges secrets into variables, secrets winning on the same name', () => {
    useEnvironmentStore.getState().setActive(env(), [row('token', 'secret')]);
    const { variables, secretNames } = useEnvironmentStore.getState();
    expect(variables).toEqual({ baseUrl: 'https://dev', token: 'secret' });
    expect(secretNames).toEqual(['token']);
  });

  it('clears everything for "no environment"', () => {
    useEnvironmentStore.getState().setActive(env(), [row('token', 'secret')]);
    useEnvironmentStore.getState().setActive(null);
    expect(useEnvironmentStore.getState()).toMatchObject({
      active: null,
      variables: {},
      secretNames: [],
    });
  });
});
