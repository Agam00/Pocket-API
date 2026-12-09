import { render, screen } from '@testing-library/react-native';

import { Character } from '../Character';

// settings (theme) are persisted with expo-sqlite's key-value store: faked in Jest.
jest.mock('expo-sqlite/kv-store', () => ({
  __esModule: true,
  default: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
}));

describe('Character', () => {
  it('shows the speech bubble and reads it as one sentence to screen readers', async () => {
    await render(<Character who="coder" says="Tap Send!" />);
    expect(screen.getByText('Tap Send!')).toBeTruthy();
    expect(screen.getByLabelText('Tap Send!')).toBeTruthy();
  });

  it('without words it is decoration only (nothing for screen readers)', async () => {
    await render(<Character who="hero" />);
    expect(screen.queryByLabelText(/.+/)).toBeNull();
  });
});
