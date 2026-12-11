const requiredUrl = (value: string | undefined, fallback: string): string => {
  const candidate = value?.trim() || fallback;

  try {
    const url = new URL(candidate);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      throw new Error('Unsupported protocol');
    }
    return url.toString().replace(/\/$/, '');
  } catch {
    return fallback;
  }
};

export const appConfig = {
  apis: {
    dummyJsonBaseUrl: requiredUrl(
      process.env.EXPO_PUBLIC_DUMMYJSON_BASE_URL,
      'https://dummyjson.com',
    ),
    theSportsDbBaseUrl: requiredUrl(
      process.env.EXPO_PUBLIC_THESPORTSDB_BASE_URL,
      'https://www.thesportsdb.com/api/v1/json',
    ),
    theSportsDbApiKey: process.env.EXPO_PUBLIC_THESPORTSDB_API_KEY?.trim() || undefined,
  },
} as const;
