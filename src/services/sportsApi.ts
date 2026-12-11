import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { appConfig } from '../app/config';

/** Empty service scaffold. Football endpoints belong to their later feature tasks. */
export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: fetchBaseQuery({ baseUrl: appConfig.apis.theSportsDbBaseUrl }),
  endpoints: () => ({}),
});
