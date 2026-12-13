import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import * as SecureStore from 'expo-secure-store';

import {
  clearTokens,
  readTokens,
  writeTokens,
} from '../../src/features/auth/storage/sessionStorage';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const mockedSecureStore = jest.mocked(SecureStore);

describe('secure token storage adapter', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedSecureStore.setItemAsync.mockResolvedValue(undefined);
    mockedSecureStore.deleteItemAsync.mockResolvedValue(undefined);
  });

  it('stores the access and refresh tokens in SecureStore', async () => {
    await writeTokens({ accessToken: 'access-value', refreshToken: 'refresh-value' });

    expect(mockedSecureStore.setItemAsync).toHaveBeenNthCalledWith(
      1,
      'soccerscore.auth.access-token.v1',
      'access-value',
    );
    expect(mockedSecureStore.setItemAsync).toHaveBeenNthCalledWith(
      2,
      'soccerscore.auth.refresh-token.v1',
      'refresh-value',
    );
  });

  it('reads a complete token pair and removes an incomplete pair', async () => {
    mockedSecureStore.getItemAsync
      .mockResolvedValueOnce('access-value')
      .mockResolvedValueOnce('refresh-value');
    await expect(readTokens()).resolves.toEqual({
      accessToken: 'access-value',
      refreshToken: 'refresh-value',
    });

    mockedSecureStore.getItemAsync.mockReset();
    mockedSecureStore.getItemAsync
      .mockResolvedValueOnce('access-value')
      .mockResolvedValueOnce(null);
    await expect(readTokens()).resolves.toBeNull();
    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledTimes(2);
  });

  it('deletes both tokens on logout', async () => {
    await clearTokens();

    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'soccerscore.auth.access-token.v1',
    );
    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'soccerscore.auth.refresh-token.v1',
    );
  });
});
