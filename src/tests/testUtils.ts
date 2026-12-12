/* eslint-disable @typescript-eslint/no-explicit-any */
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { defaultSerializeQueryArgs } from '@reduxjs/toolkit/query';
import { expect } from 'vitest';

import { apiSlice } from '../domain/api/apiSlice';
import type { AppState } from '../domain/app/types';
import searchReducer, { initialSearchState, SearchState } from '../domain/unit/state/searchSlice';
import { getSportUnitsQueryArgs, unitApi } from '../domain/unit/state/unitApi';
import { NormalizedUnitSchema, SportFilter, Unit } from '../domain/unit/types';

/**
 * Test assertion utilities for consistent testing patterns across the application
 */

export const expectEmptyString = (result: string) => {
  expect(result).toBe("");
};

export const expectArrayResult = (result: any[]) => {
  expect(Array.isArray(result)).toBe(true);
};

export const expectNumberArray = (result: any[]) => {
  expectArrayResult(result);
  expect(result.every(id => typeof id === "number")).toBe(true);
};

export const expectStringArray = (result: any[]) => {
  expectArrayResult(result);
  expect(result.every(item => typeof item === "string")).toBe(true);
};

export const expectNonEmptyArray = (result: any[]) => {
  expectArrayResult(result);
  expect(result.length).toBeGreaterThan(0);
};

/**
 * Mock data creation utilities
 */

export const createMockResponse = (data: any, status = 200) => new Response(JSON.stringify(data), {
  status,
  statusText: status === 200 ? 'OK' : 'Error',
  headers: { 'Content-Type': 'application/json' },
});

export const createTranslatableString = (baseText: string, overrides: Record<string, string> = {}) => ({
  fi: baseText,
  en: `${baseText} EN`,
  sv: `${baseText} SV`,
  ...overrides,
});

/**
 * RTK Query test utilities
 */

export const createTestStoreState = (apiState = {}) => ({
  api: {
    queries: {},
    mutations: {},
    provided: {
      tags: {
        AppWideNotification: {},
        Service: {},
        Address: {},
      },
      keys: {},
    },
    subscriptions: {},
    config: {
      reducerPath: 'api' as const,
      online: true,
      focused: true,
      middlewareRegistered: false as boolean | "conflict",
      refetchOnMountOrArgChange: false,
      refetchOnReconnect: false,
      refetchOnFocus: false,
      keepUnusedDataFor: 60,
      invalidationBehavior: 'delayed' as const,
    },
    ...apiState,
  },
});

/**
 * Unit domain test utilities
 */

// Test constants
export const TEST_COORDINATES = {
  HELSINKI: [24.94, 60.17] as [number, number],
  ESPOO: [24.95, 60.18] as [number, number],
  VANTAA: [25.0, 60.2] as [number, number],
  TURKU: [22.27, 60.45] as [number, number],
  TAMPERE: [23.76, 61.50] as [number, number],
};

export const TEST_SERVICES = {
  SKIING: 191, // SKI_TRACK
  SWIMMING: 730, // SWIMMING_PLACE
  ICE_SKATING: 406, // ICE_SKATING_FIELD
  ICE_SWIMMING: 684, // ICE_SWIMMING_PLACE
  SLEDDING: 1083, // SLEDDING_HILL
};

// Helper functions
export const createInitialSearchState = (overrides = {}): SearchState => ({
  ...initialSearchState,
  ...overrides,
});

export const createApiTestStore = () => configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (gDM) => gDM().concat(apiSlice.middleware),
});

export const createMockUnit = (id: number, overrides: Partial<Unit> = {}): Unit => ({
  id,
  name: createTranslatableString(`Test Unit ${id}`),
  location: { coordinates: TEST_COORDINATES.HELSINKI },
  services: [TEST_SERVICES.SKIING],
  ...overrides,
} as unknown as Unit);

export const createMockSchema = (units: Unit[]): NormalizedUnitSchema => ({
  entities: {
    unit: Object.fromEntries(units.map(unit => [unit.id, unit])),
  },
  result: units.map(unit => unit.id),
} as unknown as NormalizedUnitSchema);

// Common mock units for reuse
export const createBasicMockUnits = (): Unit[] => [
  createMockUnit(1, { services: [102, 103] }),
  createMockUnit(2, { 
    location: { coordinates: TEST_COORDINATES.ESPOO },
    services: [103, 105]
  }),
];

// App state (api part) where the unit queries have already been fulfilled
export const createUnitQueriesState = ({
  seasonalUnits,
  sportUnits,
}: {
  seasonalUnits?: Unit[];
  sportUnits?: { sport: SportFilter; units: Unit[] };
}) => {
  const fulfilled = (endpointName: string, originalArgs: unknown, units: Unit[]) => ({
    status: 'fulfilled',
    endpointName,
    requestId: 'test-request-id',
    originalArgs,
    startedTimeStamp: 0,
    fulfilledTimeStamp: 0,
    data: createMockSchema(units),
  });

  const queries: Record<string, unknown> = {};

  if (seasonalUnits) {
    queries['getAllSeasonalUnits(undefined)'] = fulfilled('getAllSeasonalUnits', undefined, seasonalUnits);
  }

  if (sportUnits) {
    const args = getSportUnitsQueryArgs(sportUnits.sport);
    const key = defaultSerializeQueryArgs({
      endpointName: 'getUnits',
      queryArgs: args,
      endpointDefinition: {} as never,
    });
    queries[key] = fulfilled('getUnits', args, sportUnits.units);
  }

  return createTestStoreState({ queries });
};

// A store with the API cache and the search state, for testing selectors
export const createUnitStore = (search: Partial<SearchState> = {}) =>
  configureStore({
    reducer: combineReducers({
      api: apiSlice.reducer,
      search: searchReducer,
    }),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(apiSlice.middleware),
    preloadedState: {
      search: createInitialSearchState(search),
    },
  });

export type UnitStore = ReturnType<typeof createUnitStore>;

export const unitStoreState = (store: UnitStore) =>
  store.getState() as unknown as AppState;

// Put units into the query cache like a finished request would
export const loadSeasonalUnits = async (store: UnitStore, units: Unit[]) => {
  await store.dispatch(
    unitApi.util.upsertQueryData('getAllSeasonalUnits', undefined, createMockSchema(units)),
  );
};

export const loadSportUnits = async (store: UnitStore, sport: SportFilter, units: Unit[]) => {
  await store.dispatch(
    unitApi.util.upsertQueryData('getUnits', getSportUnitsQueryArgs(sport)!, createMockSchema(units)),
  );
};
