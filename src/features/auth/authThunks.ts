import { createAsyncThunk } from '@reduxjs/toolkit';

import { authApi } from '../../services/authApi';
import { sportsApi } from '../../services/sportsApi';
import { clearTokens, readTokens } from './storage/sessionStorage';
import type { AuthUser } from './types';
import type { RootState } from '../../app/store';

function hasUnauthorizedStatus(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('status' in error)) return false;
  return error.status === 401 || error.status === 403;
}

export const initializeSession = createAsyncThunk<
  AuthUser | null,
  void,
  { state: RootState; rejectValue: string }
>(
  'auth/initializeSession',
  async (_arg, { dispatch, rejectWithValue }) => {
    try {
      const tokens = await readTokens();
      if (!tokens) return null;

      return await dispatch(
        authApi.endpoints.getCurrentUser.initiate(undefined, {
          forceRefetch: true,
          subscribe: false,
        }),
      ).unwrap();
    } catch (error) {
      if (hasUnauthorizedStatus(error)) {
        try {
          await clearTokens();
          return null;
        } catch {
          return rejectWithValue('The expired session could not be cleared securely. Try again.');
        }
      }

      return rejectWithValue(
        'Could not check your saved session. Check your connection and retry.',
      );
    }
  },
  {
    condition: (_arg, { getState }) => {
      const auth = getState().auth;
      return (
        !auth.sessionRequestPending && (auth.status === 'initializing' || auth.status === 'error')
      );
    },
  },
);

export const logout = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_arg, { dispatch, rejectWithValue }) => {
    try {
      await clearTokens();
    } catch {
      return rejectWithValue('Secure tokens could not be deleted. Please try again.');
    }

    dispatch(authApi.util.resetApiState());
    dispatch(sportsApi.util.resetApiState());
  },
);
