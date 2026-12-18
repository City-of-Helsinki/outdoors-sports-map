import { configureStore as rawConfigureStore } from "@reduxjs/toolkit";
import { PersistedState, persistReducer, persistStore } from "redux-persist";
import type { PersistPartial } from "redux-persist/es/persistReducer";
import storage from "redux-persist/lib/storage";

import createRootReducer from "./createRootReducer";
import { apiSlice } from "../api/apiSlice";
import { APP_NAME } from "../app/appConstants";

export type RootState = ReturnType<ReturnType<typeof createRootReducer>>;

// State persisted by older versions
type LegacyPersistedState = (PersistedState & { service?: unknown }) | undefined;

const createStore = (preloadedState?: RootState) => {
  const persistConfig = {
    key: "primary",
    storage,
    whitelist: ["map"],
    blacklist: ["api"], // Don't persist RTK Query cache
    keyPrefix: `${APP_NAME}:`,
    version: 1, // Increment version to clear old persisted state with "service" key
    migrate: (persisted: PersistedState): Promise<PersistedState> => {
      const state = persisted as LegacyPersistedState;
      // Remove old "service" key from persisted state
      if (state?.service) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { service, ...rest } = state;
        return Promise.resolve(rest);
      }
      return Promise.resolve(state);
    },
  };

  const rootReducer = createRootReducer();
  const persistedReducer = persistReducer(persistConfig, rootReducer);

  const store = rawConfigureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: ["persist/PERSIST", "persist/REHYDRATE"],
        },
        immutableCheck: {
          // Ignore large state paths that are managed by RTK Query
          ignoredPaths: ["api.queries", "api.mutations"],
          warnAfter: 128, // Increase threshold from 32ms to 128ms
        },
      }).concat(apiSlice.middleware),
    preloadedState: preloadedState as (RootState & PersistPartial) | undefined,
  });

  const persistor = persistStore(store);

  return {
    store,
    persistor,
  };
};

export type AppStore = ReturnType<typeof createStore>["store"];
export type AppDispatch = AppStore["dispatch"];

export default createStore;
