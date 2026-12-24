'use client';

import { Provider } from 'react-redux';

import { store } from '../../store';

// The only reducer is RTK Query, which is already excluded from persistence.
// Waiting for browser storage here hid every public route from server rendering.
// Keep the original store and persistence setup without masking public HTML.
export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}
