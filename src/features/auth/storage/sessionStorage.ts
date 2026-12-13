import * as SecureStore from 'expo-secure-store';

import type { AuthTokenPair } from '../types';

const ACCESS_TOKEN_KEY = 'soccerscore.auth.access-token.v1';
const REFRESH_TOKEN_KEY = 'soccerscore.auth.refresh-token.v1';

export async function readTokens(): Promise<AuthTokenPair | null> {
  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  ]);

  if (!accessToken || !refreshToken) {
    if (accessToken || refreshToken) {
      await clearTokens();
    }
    return null;
  }

  return { accessToken, refreshToken };
}

export async function writeTokens(tokens: AuthTokenPair): Promise<void> {
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
  } catch {
    await clearTokens();
    throw new Error('Secure session storage is unavailable.');
  }
}

export async function clearTokens(): Promise<void> {
  const results = await Promise.allSettled([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);

  if (results.some((result) => result.status === 'rejected')) {
    throw new Error('Secure session storage could not be cleared.');
  }
}
