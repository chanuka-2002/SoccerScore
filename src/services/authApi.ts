import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { z } from 'zod';

import { appConfig } from '../app/config';
import { consumeAuthRequest } from '../features/auth/services/pendingAuthRequests';
import { clearTokens, readTokens, writeTokens } from '../features/auth/storage/sessionStorage';
import type {
  AuthRequestHandle,
  AuthTokenPair,
  AuthUser,
  LoginCredentials,
  RegistrationAcknowledgement,
  RegistrationRequest,
} from '../features/auth/types';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: appConfig.apis.dummyJsonBaseUrl,
  timeout: 15_000,
});

const profileSchema = z.object({
  id: z.union([z.string(), z.number()]),
  username: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  image: z.string().nullable().optional(),
});

const tokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

const loginResponseSchema = profileSchema.extend({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

const registrationResponseSchema = z.object({
  id: z.union([z.string(), z.number()]),
});

export function mapDummyJsonProfile(value: unknown): AuthUser | null {
  const parsed = profileSchema.safeParse(value);
  if (!parsed.success) return null;

  const profile: AuthUser = {
    id: String(parsed.data.id),
    username: parsed.data.username,
    firstName: parsed.data.firstName,
    lastName: parsed.data.lastName,
    email: parsed.data.email,
  };

  if (parsed.data.image !== undefined) profile.image = parsed.data.image;
  return profile;
}

type AuthBaseQuery = BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>;

type RefreshOutcome = { kind: 'refreshed' } | { kind: 'invalid' } | { kind: 'temporary-error' };

function safeError(error: FetchBaseQueryError): FetchBaseQueryError {
  if (typeof error.status === 'number') {
    const message =
      error.status === 400 || error.status === 401
        ? 'Invalid username or password.'
        : 'The authentication service could not complete the request.';
    return { status: error.status, data: { message } };
  }

  const safeMessage = 'The authentication service could not be reached.';
  switch (error.status) {
    case 'PARSING_ERROR':
      return {
        status: 'PARSING_ERROR',
        originalStatus: error.originalStatus,
        data: 'Response could not be read.',
        error: safeMessage,
      };
    case 'FETCH_ERROR':
      return { status: 'FETCH_ERROR', error: safeMessage };
    case 'TIMEOUT_ERROR':
      return { status: 'TIMEOUT_ERROR', error: safeMessage };
    case 'CUSTOM_ERROR':
      return { status: 'CUSTOM_ERROR', error: safeMessage };
  }
}

function addBearerToken(args: string | FetchArgs, accessToken: string): FetchArgs {
  const request: FetchArgs = typeof args === 'string' ? { url: args } : { ...args };
  const headers = new Headers(request.headers as unknown as HeadersInit);
  headers.set('Authorization', `Bearer ${accessToken}`);
  return { ...request, headers };
}

function safeResult(
  result: Awaited<ReturnType<typeof rawBaseQuery>>,
): { data: unknown } | { error: FetchBaseQueryError } {
  return result.error ? { error: safeError(result.error) } : { data: result.data };
}

async function refreshTokens(
  api: Parameters<AuthBaseQuery>[1],
  extraOptions: Parameters<AuthBaseQuery>[2],
): Promise<RefreshOutcome> {
  let stored: AuthTokenPair | null;
  try {
    stored = await readTokens();
  } catch {
    return { kind: 'temporary-error' };
  }

  if (!stored?.refreshToken) return { kind: 'invalid' };

  const result = await rawBaseQuery(
    { url: '/auth/refresh', method: 'POST', body: { refreshToken: stored.refreshToken } },
    api,
    extraOptions,
  );

  if (result.error) {
    if (result.error.status === 400 || result.error.status === 401 || result.error.status === 403) {
      try {
        await clearTokens();
        return { kind: 'invalid' };
      } catch {
        return { kind: 'temporary-error' };
      }
    }
    return { kind: 'temporary-error' };
  }

  const parsed = tokenPairSchema.safeParse(result.data);
  if (!parsed.success) return { kind: 'temporary-error' };

  try {
    await writeTokens(parsed.data);
    return { kind: 'refreshed' };
  } catch {
    return { kind: 'temporary-error' };
  }
}

let refreshInFlight: Promise<RefreshOutcome> | null = null;

function getOrStartRefresh(
  api: Parameters<AuthBaseQuery>[1],
  extraOptions: Parameters<AuthBaseQuery>[2],
): Promise<RefreshOutcome> {
  if (!refreshInFlight) {
    refreshInFlight = refreshTokens(api, extraOptions).finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

const authenticatedBaseQuery: AuthBaseQuery = async (args, api, extraOptions) => {
  if (api.endpoint === 'login' || api.endpoint === 'register') {
    return safeResult(await rawBaseQuery(args, api, extraOptions));
  }

  let tokens: AuthTokenPair | null;
  try {
    tokens = await readTokens();
  } catch {
    return {
      error: {
        status: 'CUSTOM_ERROR',
        error: 'Secure session storage is unavailable.',
      },
    };
  }

  if (!tokens?.accessToken) {
    return { error: { status: 401, data: { message: 'No valid session is available.' } } };
  }

  const initialResult = await rawBaseQuery(
    addBearerToken(args, tokens.accessToken),
    api,
    extraOptions,
  );
  if (!initialResult.error || initialResult.error.status !== 401) {
    return safeResult(initialResult);
  }

  const refresh = await getOrStartRefresh(api, extraOptions);
  if (refresh.kind === 'temporary-error') {
    return {
      error: {
        status: 'CUSTOM_ERROR',
        error: 'Your session could not be checked because the service is temporarily unavailable.',
      },
    };
  }
  if (refresh.kind === 'invalid') return safeResult(initialResult);

  let refreshedTokens: AuthTokenPair | null;
  try {
    refreshedTokens = await readTokens();
  } catch {
    return {
      error: { status: 'CUSTOM_ERROR', error: 'Secure session storage is unavailable.' },
    };
  }
  if (!refreshedTokens?.accessToken) {
    return { error: { status: 401, data: { message: 'No valid session is available.' } } };
  }

  const retryResult = await rawBaseQuery(
    addBearerToken(args, refreshedTokens.accessToken),
    api,
    extraOptions,
  );

  if (retryResult.error?.status === 401 || retryResult.error?.status === 403) {
    try {
      await clearTokens();
    } catch {
      return {
        error: { status: 'CUSTOM_ERROR', error: 'Secure session storage could not be cleared.' },
      };
    }
  }

  return safeResult(retryResult);
};

function customError(error: string): FetchBaseQueryError {
  return { status: 'CUSTOM_ERROR', error };
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: authenticatedBaseQuery,
  endpoints: (build) => ({
    login: build.mutation<AuthUser, AuthRequestHandle>({
      async queryFn({ requestId }, api, extraOptions, baseQuery) {
        const pending = consumeAuthRequest(requestId, 'login');
        if (!pending || pending.kind !== 'login') {
          return {
            error: customError('The login request is no longer available. Please try again.'),
          };
        }

        const credentials: LoginCredentials = pending.body;
        const response = await baseQuery({ url: '/auth/login', method: 'POST', body: credentials });
        if (response.error) return { error: response.error };

        const parsed = loginResponseSchema.safeParse(response.data);
        if (!parsed.success) {
          return { error: customError('The authentication response was not valid.') };
        }

        const { accessToken, refreshToken } = parsed.data;
        const user = mapDummyJsonProfile(parsed.data);
        if (!user) return { error: customError('The authentication response was not valid.') };

        try {
          await writeTokens({ accessToken, refreshToken });
        } catch {
          return { error: customError('Secure session storage is unavailable.') };
        }

        return { data: user };
      },
    }),
    register: build.mutation<RegistrationAcknowledgement, AuthRequestHandle>({
      async queryFn({ requestId }, api, extraOptions, baseQuery) {
        const pending = consumeAuthRequest(requestId, 'registration');
        if (!pending || pending.kind !== 'registration') {
          return {
            error: customError(
              'The registration request is no longer available. Please try again.',
            ),
          };
        }

        const body: RegistrationRequest = pending.body;
        const response = await baseQuery({ url: '/users/add', method: 'POST', body });
        if (response.error) return { error: response.error };

        const parsed = registrationResponseSchema.safeParse(response.data);
        if (!parsed.success) {
          return { error: customError('The registration response was not valid.') };
        }

        return { data: { created: true } };
      },
    }),
    refreshSession: build.mutation<{ refreshed: true }, void>({
      async queryFn(_arg, api, extraOptions) {
        const outcome = await getOrStartRefresh(api, extraOptions);
        if (outcome.kind === 'refreshed') return { data: { refreshed: true } };
        if (outcome.kind === 'invalid') {
          return {
            error: { status: 401, data: { message: 'The saved session is no longer valid.' } },
          };
        }
        return {
          error: customError(
            'The session could not be refreshed because the service is unavailable.',
          ),
        };
      },
    }),
    getCurrentUser: build.query<AuthUser, void>({
      async queryFn(_arg, api, extraOptions, baseQuery) {
        const response = await baseQuery('/auth/me');
        if (response.error) return { error: response.error };

        const user = mapDummyJsonProfile(response.data);
        return user
          ? { data: user }
          : {
              error: customError(
                'The profile response did not contain a valid SoccerScore profile.',
              ),
            };
      },
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useRefreshSessionMutation,
  useGetCurrentUserQuery,
} = authApi;
