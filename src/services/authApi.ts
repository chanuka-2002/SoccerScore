import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { appConfig } from '../app/config';

/** Empty service scaffold. Authentication endpoints belong to T03. */
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: appConfig.apis.dummyJsonBaseUrl }),
  endpoints: () => ({}),
});
