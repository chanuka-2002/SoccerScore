import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { logout } from '../auth/authThunks';
import type { FavouriteEntity } from './types';
import { readFavourites, writeFavourites } from './storage/favouritesStorage';

export type HydrationStatus = 'idle' | 'loading' | 'ready' | 'error';
export type PersistenceStatus = 'idle' | 'saving' | 'saved' | 'error';
export interface FavouritesState {
  activeUserId: string | null;
  items: FavouriteEntity[];
  hydrationStatus: HydrationStatus;
  persistenceStatus: PersistenceStatus;
  error: string | null;
  requestId: string | null;
  revision: number;
}

const initialState: FavouritesState = {
  activeUserId: null,
  items: [],
  hydrationStatus: 'idle',
  persistenceStatus: 'idle',
  error: null,
  requestId: null,
  revision: 0,
};

export const hydrateFavourites = createAsyncThunk<
  FavouriteEntity[],
  string,
  { rejectValue: string }
>('favourites/hydrate', async (userId, { rejectWithValue }) => {
  try {
    return await readFavourites(userId);
  } catch {
    return rejectWithValue('Saved favourites could not be loaded. Retry to access them.');
  }
});

export const persistFavourites = createAsyncThunk<
  { userId: string; revision: number },
  { userId: string; revision: number; items: FavouriteEntity[] },
  { rejectValue: { userId: string; revision: number; message: string } }
>('favourites/persist', async (payload, { rejectWithValue }) => {
  try {
    await writeFavourites(payload.userId, payload.items);
    return { userId: payload.userId, revision: payload.revision };
  } catch {
    return rejectWithValue({
      userId: payload.userId,
      revision: payload.revision,
      message: 'Favourites could not be saved. Your changes are still available in this session.',
    });
  }
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavourite(state, action: PayloadAction<{ userId: string; favourite: FavouriteEntity }>) {
      if (state.activeUserId !== action.payload.userId || state.hydrationStatus !== 'ready') return;
      const index = state.items.findIndex((item) => item.id === action.payload.favourite.id);
      if (index >= 0) state.items.splice(index, 1);
      else state.items.unshift(action.payload.favourite);
      state.revision += 1;
      state.persistenceStatus = 'saving';
      state.error = null;
    },
    removeFavourite(state, action: PayloadAction<{ userId: string; favouriteId: string }>) {
      if (state.activeUserId !== action.payload.userId || state.hydrationStatus !== 'ready') return;
      state.items = state.items.filter((item) => item.id !== action.payload.favouriteId);
      state.revision += 1;
      state.persistenceStatus = 'saving';
      state.error = null;
    },
    clearActiveFavourites() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.pending, (state, action) => {
        state.activeUserId = action.meta.arg;
        state.items = [];
        state.hydrationStatus = 'loading';
        state.persistenceStatus = 'idle';
        state.error = null;
        state.requestId = action.meta.requestId;
        state.revision = 0;
      })
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        if (state.activeUserId !== action.meta.arg || state.requestId !== action.meta.requestId)
          return;
        state.items = action.payload;
        state.hydrationStatus = 'ready';
        state.requestId = null;
      })
      .addCase(hydrateFavourites.rejected, (state, action) => {
        if (state.activeUserId !== action.meta.arg || state.requestId !== action.meta.requestId)
          return;
        state.hydrationStatus = 'error';
        state.persistenceStatus = 'idle';
        state.error =
          action.payload ?? 'Saved favourites could not be loaded. Retry to access them.';
        state.requestId = null;
      })
      .addCase(persistFavourites.pending, (state, action) => {
        if (
          state.activeUserId === action.meta.arg.userId &&
          state.revision === action.meta.arg.revision &&
          state.hydrationStatus === 'ready'
        )
          state.persistenceStatus = 'saving';
      })
      .addCase(persistFavourites.fulfilled, (state, action) => {
        if (
          state.activeUserId === action.payload.userId &&
          state.revision === action.payload.revision
        ) {
          state.persistenceStatus = 'saved';
          state.error = null;
        }
      })
      .addCase(persistFavourites.rejected, (state, action) => {
        const failure = action.payload;
        if (
          failure &&
          state.activeUserId === failure.userId &&
          state.revision === failure.revision
        ) {
          state.persistenceStatus = 'error';
          state.error = failure.message;
        }
      })
      .addCase(logout.fulfilled, () => initialState);
  },
});

export const { clearActiveFavourites, removeFavourite, toggleFavourite } = favouritesSlice.actions;
export const selectFavouriteItems = (state: RootState) => state.favourites.items;
export const selectFavouriteHydrationStatus = (state: RootState) =>
  state.favourites.hydrationStatus;
export const selectFavouritePersistenceStatus = (state: RootState) =>
  state.favourites.persistenceStatus;
export const selectFavouriteError = (state: RootState) => state.favourites.error;
export const selectFavouriteRevision = (state: RootState) => state.favourites.revision;
export const selectUserFavourites = (state: RootState) =>
  state.auth.user && state.favourites.activeUserId === state.auth.user.id
    ? state.favourites.items
    : [];
export const selectClubFavourite = (state: RootState, clubId: string) =>
  state.auth.user !== null &&
  state.favourites.activeUserId === state.auth.user.id &&
  state.favourites.hydrationStatus === 'ready' &&
  state.favourites.items.some((item) => item.kind === 'club' && item.entityId === clubId);
export const selectPlayerFavourite = (state: RootState, playerId: string) =>
  state.auth.user !== null &&
  state.favourites.activeUserId === state.auth.user.id &&
  state.favourites.hydrationStatus === 'ready' &&
  state.favourites.items.some((item) => item.kind === 'player' && item.entityId === playerId);
export const selectFavouriteCount = (state: RootState) => selectUserFavourites(state).length;

export default favouritesSlice.reducer;
