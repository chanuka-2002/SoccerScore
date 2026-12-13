import type { RootState } from '../../app/store';

export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectAuthStatus = (state: RootState) => state.auth.status;
export const selectIsInitializing = (state: RootState) => state.auth.isInitializing;
export const selectSessionError = (state: RootState) => state.auth.sessionError;
export const selectRegistrationNotice = (state: RootState) => state.auth.registrationNotice;
export const selectLogoutPending = (state: RootState) => state.auth.logoutPending;
