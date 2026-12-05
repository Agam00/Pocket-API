import { create } from 'zustand';

import { variablesFromRows, type Variables } from '@/features/environments/variables';
import type { Environment } from '@/features/environments/environmentsRepo';

// The active environment, kept in memory so every screen can read its variables instantly
// (the URL preview while typing, and Send). Which one is active is remembered in
// settingsStore (persisted); ActiveEnvironmentLoader loads it from the database.

type EnvironmentState = {
  active: Environment | null;
  variables: Variables; // derived from `active`, ready for sendRequest
  setActive: (environment: Environment | null) => void;
};

export const useEnvironmentStore = create<EnvironmentState>()((set) => ({
  active: null,
  variables: {},
  setActive: (environment) =>
    set({
      active: environment,
      variables: environment ? variablesFromRows(environment.variables) : {},
    }),
}));
