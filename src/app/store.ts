import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import { authApi } from '../services/authApi';
import { sportsApi } from '../services/sportsApi';
import favouritesReducer, {
  persistFavourites,
  removeFavourite,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';

const favouritesListener = createListenerMiddleware();
favouritesListener.startListening({
  matcher: isAnyOf(toggleFavourite, removeFavourite),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    const favourites = state.favourites;
    if (favourites.hydrationStatus !== 'ready' || !favourites.activeUserId) return;
    await listenerApi.dispatch(
      persistFavourites({
        userId: favourites.activeUserId,
        revision: favourites.revision,
        items: favourites.items,
      }),
    );
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    [authApi.reducerPath]: authApi.reducer,
    [sportsApi.reducerPath]: sportsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(favouritesListener.middleware)
      .concat(authApi.middleware, sportsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
