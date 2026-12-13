import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { AuthUser } from './types';
import { initializeSession, logout } from './authThunks';

export type AuthStatus = 'initializing' | 'authenticated' | 'unauthenticated' | 'error';

export type AuthState = {
  user: AuthUser | null;
  status: AuthStatus;
  isInitializing: boolean;
  sessionRequestPending: boolean;
  sessionError: string | null;
  registrationNotice: string | null;
  logoutPending: boolean;
};

const initialState: AuthState = {
  user: null,
  status: 'initializing',
  isInitializing: true,
  sessionRequestPending: false,
  sessionError: null,
  registrationNotice: null,
  logoutPending: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.status = 'authenticated';
      state.isInitializing = false;
      state.sessionRequestPending = false;
      state.sessionError = null;
      state.registrationNotice = null;
    },
    setUnauthenticated(state) {
      state.user = null;
      state.status = 'unauthenticated';
      state.isInitializing = false;
      state.sessionRequestPending = false;
      state.sessionError = null;
      state.registrationNotice = null;
    },
    setRegistrationNotice(state, action: PayloadAction<string>) {
      state.registrationNotice = action.payload;
    },
    clearRegistrationNotice(state) {
      state.registrationNotice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeSession.pending, (state) => {
        state.status = 'initializing';
        state.isInitializing = true;
        state.sessionRequestPending = true;
        state.sessionError = null;
      })
      .addCase(initializeSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = action.payload ? 'authenticated' : 'unauthenticated';
        state.isInitializing = false;
        state.sessionRequestPending = false;
        state.sessionError = null;
      })
      .addCase(initializeSession.rejected, (state, action) => {
        if (action.meta.condition) return;
        state.user = null;
        state.status = 'error';
        state.isInitializing = false;
        state.sessionRequestPending = false;
        state.sessionError = action.payload ?? 'Your session could not be restored. Try again.';
      })
      .addCase(logout.pending, (state) => {
        state.logoutPending = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
        state.isInitializing = false;
        state.sessionRequestPending = false;
        state.sessionError = null;
        state.registrationNotice = null;
        state.logoutPending = false;
      })
      .addCase(logout.rejected, (state) => {
        state.logoutPending = false;
      });
  },
});

export const {
  clearRegistrationNotice,
  setAuthenticated,
  setRegistrationNotice,
  setUnauthenticated,
} = authSlice.actions;

export default authSlice.reducer;
