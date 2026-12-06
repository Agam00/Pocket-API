import { create } from 'zustand';

import { variablesFromRows, type Variables } from '@/features/environments/variables';
import type { Environment } from '@/features/environments/environmentsRepo';
import type { KeyValue } from '@/types/http';

// The active environment, kept in memory so every screen can read its variables instantly
// (the URL preview while typing, and Send). Which one is active is remembered in
// settingsStore (persisted); ActiveEnvironmentLoader loads it from the database.

type EnvironmentState = {
  active: Environment | null;
  variables: Variables; // plain + secret variables merged, ready for sendRequest
  secretNames: string[]; // which names are secret (so the UI can hide their values)
  setActive: (environment: Environment | null, secrets?: KeyValue[]) => void;
};

export const useEnvironmentStore = create<EnvironmentState>()((set) => ({
  active: null,
  variables: {},
  secretNames: [],
  setActive: (environment, secrets = []) => {
    if (!environment) return set({ active: null, variables: {}, secretNames: [] });
    const secretVariables = variablesFromRows(secrets);
    set({
      active: environment,
      // Spread order: a secret wins over a plain variable with the same name.
      variables: { ...variablesFromRows(environment.variables), ...secretVariables },
      secretNames: Object.keys(secretVariables),
    });
  },
}));
