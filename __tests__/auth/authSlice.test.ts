import { describe, expect, it } from '@jest/globals';

import authReducer, { setAuthenticated } from '../../src/features/auth/authSlice';
import { initializeSession, logout } from '../../src/features/auth/authThunks';
import type { AuthUser } from '../../src/features/auth/types';

const user: AuthUser = {
  id: '7',
  username: 'goalkeeper',
  firstName: 'Sam',
  lastName: 'Keeper',
  email: 'sam@example.com',
};

describe('auth state transitions', () => {
  it('starts initializing and adopts the allowlisted user after restoration', () => {
    let state = authReducer(undefined, { type: '@@test/INIT' });
    expect(state.status).toBe('initializing');
    expect(state.isInitializing).toBe(true);

    state = authReducer(state, initializeSession.pending('restore-1', undefined));
    expect(state.sessionRequestPending).toBe(true);

    state = authReducer(state, initializeSession.fulfilled(user, 'restore-1', undefined));
    expect(state.status).toBe('authenticated');
    expect(state.isInitializing).toBe(false);
    expect(state.user).toEqual(user);
  });

  it('clears profile state after logout', () => {
    let state = authReducer(undefined, setAuthenticated(user));
    state = authReducer(state, logout.pending('logout-1', undefined));
    expect(state.logoutPending).toBe(true);

    state = authReducer(state, logout.fulfilled(undefined, 'logout-1', undefined));
    expect(state.status).toBe('unauthenticated');
    expect(state.user).toBeNull();
    expect(state.logoutPending).toBe(false);
  });

  it('preserves the session error state for retry instead of claiming logout', () => {
    let state = authReducer(undefined, initializeSession.pending('restore-2', undefined));
    state = authReducer(
      state,
      initializeSession.rejected(null, 'restore-2', undefined, 'Temporary connection failure'),
    );

    expect(state.status).toBe('error');
    expect(state.isInitializing).toBe(false);
    expect(state.sessionError).toBe('Temporary connection failure');
  });
});
