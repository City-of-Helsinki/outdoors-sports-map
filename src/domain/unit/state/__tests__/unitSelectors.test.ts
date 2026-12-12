import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiSlice } from '../../../api/apiSlice';
import { AppState } from '../../../app/types';
import { UnitServices } from '../../../service/serviceConstants';
import { SportFilter, Unit } from '../../types';
import { UnitConnectionTags, UnitFilters, UnitFilterValues } from '../../unitConstants';
import searchReducer from '../searchSlice';
import { getSportUnitsQueryArgs, unitApi } from '../unitApi';
import {
  selectHasUnits,
  selectIsFetchingSportUnits,
  selectIsMapLoading,
  selectIsSearchLoading,
  selectUnitById,
  selectUnitSuggestions,
  selectVisibleUnits,
} from '../unitSelectors';
import {
  TEST_SERVICES,
  createInitialSearchState,
  createMockSchema,
  createMockUnit,
  createTranslatableString,
} from '../../../../tests/testUtils';

// Each sport gets its own query arguments, like in the app
vi.mock('../unitApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../unitApi')>();
  return {
    ...actual,
    getSportUnitsQueryArgs: vi.fn((sport: string) => ({
      services: [[...sport].reduce((sum, char) => sum + char.charCodeAt(0), 0)],
    })),
  };
});

// Condition updates depend on the current time; they are tested with the helper
vi.mock('../../unitHelpers', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../unitHelpers')>();
  return {
    ...actual,
    handleUnitConditionUpdates: vi.fn((units) => units),
  };
});

const createStore = (search: object = {}) =>
  configureStore({
    reducer: {
      [apiSlice.reducerPath]: apiSlice.reducer,
      search: searchReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(apiSlice.middleware),
    preloadedState: {
      search: createInitialSearchState(search),
    } as never,
  });

type TestStore = ReturnType<typeof createStore>;

const stateOf = (store: TestStore) => store.getState() as unknown as AppState;

const loadSeasonalUnits = async (store: TestStore, units: Unit[]) => {
  await store.dispatch(
    unitApi.util.upsertQueryData('getAllSeasonalUnits', undefined, createMockSchema(units)),
  );
};

const loadSportUnits = async (store: TestStore, sport: SportFilter, units: Unit[]) => {
  await store.dispatch(
    unitApi.util.upsertQueryData('getUnits', getSportUnitsQueryArgs(sport)!, createMockSchema(units)),
  );
};

// Starts a request that never finishes, so the query stays pending
const startPendingRequest = async (
  store: TestStore,
  request: () => Parameters<TestStore['dispatch']>[0],
) => {
  store.dispatch(request());
  await Promise.resolve();
};

describe('unitSelectors', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn(() => new Promise<Response>(() => undefined));
  });

  describe('selectUnitById', () => {
    const testUnit = createMockUnit(123, { name: createTranslatableString('Test Unit') });

    it('returns a seasonal unit by ID', async () => {
      const store = createStore();
      await loadSeasonalUnits(store, [testUnit]);

      expect(selectUnitById(stateOf(store), '123')).toEqual(testUnit);
    });

    it('accepts a numeric ID', async () => {
      const store = createStore();
      await loadSeasonalUnits(store, [testUnit]);

      expect(selectUnitById(stateOf(store), 123)).toEqual(testUnit);
    });

    it('falls back to the units of the given sport', async () => {
      const store = createStore();
      await loadSportUnits(store, UnitFilters.SKIING, [testUnit]);

      expect(selectUnitById(stateOf(store), '123')).toBeUndefined();
      expect(selectUnitById(stateOf(store), '123', UnitFilters.SKIING)).toEqual(testUnit);
    });

    it('prefers the seasonal unit over the sport one', async () => {
      const store = createStore();
      const seasonalUnit = createMockUnit(123, { name: createTranslatableString('Seasonal') });
      await loadSportUnits(store, UnitFilters.SKIING, [testUnit]);
      await loadSeasonalUnits(store, [seasonalUnit]);

      expect(selectUnitById(stateOf(store), '123', UnitFilters.SKIING)).toEqual(seasonalUnit);
    });

    it('returns undefined for a non-existent or missing ID', async () => {
      const store = createStore();
      await loadSeasonalUnits(store, [testUnit]);

      expect(selectUnitById(stateOf(store), '999')).toBeUndefined();
      expect(selectUnitById(stateOf(store), undefined)).toBeUndefined();
    });
  });

  describe('selectVisibleUnits', () => {
    // Units are named after what they are, and the state is built by loading
    // them into the query cache like the app does.
    const unitOfType = (
      id: number,
      service: number,
      overrides: Partial<Unit> = {},
    ) => createMockUnit(id, { services: [service], connections: [], ...overrides });

    const skiTrack = (id: number) => unitOfType(id, UnitServices.SKI_TRACK);
    const dogSkijoringTrack = (id: number) =>
      unitOfType(id, UnitServices.SKI_TRACK, {
        connections: [{
          section_type: 'unit',
          name: createTranslatableString('Dog skijoring'),
          www: createTranslatableString(''),
          tags: [UnitConnectionTags.DOG_SKIJORING_TRACK],
        }],
      });
    const swimmingPlace = (id: number) => unitOfType(id, UnitServices.SWIMMING_PLACE);
    const iceSwimmingPlace = (id: number) => unitOfType(id, UnitServices.ICE_SWIMMING_PLACE);
    const campsite = (id: number) => unitOfType(id, UnitServices.CAMPING);
    const leanTo = (id: number) => unitOfType(id, UnitServices.LEAN_TO);
    const cookingFacility = (id: number) => unitOfType(id, UnitServices.COOKING_FACILITY);

    const inGoodCondition = (unit: Unit): Unit => ({
      ...unit,
      observations: [{
        property: 'kunto',
        value: 'hyvä',
        quality: 'good',
        primary: true,
        time: '2024-01-01T10:00:00Z',
      }] as unknown as Unit['observations'],
    });

    const appWith = async ({
      sport,
      units = [],
      seasonalUnits,
      search = {},
    }: {
      sport: SportFilter;
      units?: Unit[];
      seasonalUnits?: Unit[];
      search?: object;
    }) => {
      const store = createStore(search);
      await loadSportUnits(store, sport, units);
      if (seasonalUnits) {
        await loadSeasonalUnits(store, seasonalUnits);
      }
      return stateOf(store);
    };

    // Order is not part of the behavior, so IDs are compared sorted
    const visibleIds = (
      state: AppState,
      sport: SportFilter,
      { status = UnitFilters.STATUS_ALL, filters = [] }: { status?: UnitFilterValues; filters?: string[] } = {},
    ) =>
      selectVisibleUnits(state, sport, status, filters.join(','))
        .map((unit) => Number(unit.id))
        .sort((a, b) => a - b);

    describe('sport and sub-filters', () => {
      it('shows only units of the selected sport', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [skiTrack(1), skiTrack(2), swimmingPlace(3)],
        });

        expect(visibleIds(state, UnitFilters.SKIING)).toEqual([1, 2]);
      });

      it('adds matching hiking units when a hiking filter is selected', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [skiTrack(1), skiTrack(2), campsite(3), cookingFacility(4), leanTo(5)],
        });

        expect(
          visibleIds(state, UnitFilters.SKIING, { filters: [UnitFilters.CAMPING] }),
        ).toEqual([1, 2, 3]);
      });

      it('adds units matching any of several selected hiking filters', async () => {
        const state = await appWith({
          sport: UnitFilters.ICE_SWIMMING,
          units: [
            iceSwimmingPlace(20), iceSwimmingPlace(21),
            leanTo(22), leanTo(23), cookingFacility(24), campsite(25),
          ],
        });

        expect(
          visibleIds(state, UnitFilters.ICE_SWIMMING, {
            filters: [UnitFilters.LEAN_TO, UnitFilters.COOKING_FACILITY],
          }),
        ).toEqual([20, 21, 22, 23, 24]);
      });

      it('narrows ski tracks by a skiing filter', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [dogSkijoringTrack(1), skiTrack(2), skiTrack(3)],
        });

        expect(
          visibleIds(state, UnitFilters.SKIING, {
            filters: [UnitFilters.SKIING_DOG_SKIJORING_TRACK],
          }),
        ).toEqual([1]);
      });

      it('combines a skiing filter with a hiking filter', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [dogSkijoringTrack(1), skiTrack(2), campsite(3), cookingFacility(4)],
        });

        expect(
          visibleIds(state, UnitFilters.SKIING, {
            filters: [UnitFilters.CAMPING, UnitFilters.SKIING_DOG_SKIJORING_TRACK],
          }),
        ).toEqual([1, 3]);
      });
    });

    describe('condition', () => {
      const swimmingPlaces = () => [
        inGoodCondition(swimmingPlace(10)),
        swimmingPlace(11),
        inGoodCondition(swimmingPlace(12)),
      ];

      it('shows only units in good condition when "status ok" is selected', async () => {
        const state = await appWith({ sport: UnitFilters.SWIMMING, units: swimmingPlaces() });

        expect(
          visibleIds(state, UnitFilters.SWIMMING, { status: UnitFilters.STATUS_OK }),
        ).toEqual([10, 12]);
      });

      it('shows units in any condition when "all" is selected', async () => {
        const state = await appWith({ sport: UnitFilters.SWIMMING, units: swimmingPlaces() });

        expect(visibleIds(state, UnitFilters.SWIMMING)).toEqual([10, 11, 12]);
      });
    });

    describe('seasonal data', () => {
      it('uses the sport units when no seasonal data is loaded', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [skiTrack(1), skiTrack(2)],
        });

        expect(visibleIds(state, UnitFilters.SKIING)).toEqual([1, 2]);
      });

      it('prefers seasonal units over the sport ones when seasonal data is loaded', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [skiTrack(1), skiTrack(2)],
          seasonalUnits: [skiTrack(20)],
        });

        expect(visibleIds(state, UnitFilters.SKIING)).toEqual([20]);
        expect(selectVisibleUnits(state, UnitFilters.SKIING, UnitFilters.STATUS_ALL, '')[0].id).toBe(20);
      });

      it('shows seasonal hiking units next to the units of the selected sport', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [skiTrack(1)],
          seasonalUnits: [campsite(20)],
        });

        expect(
          visibleIds(state, UnitFilters.SKIING, { filters: [UnitFilters.CAMPING] }),
        ).toEqual([1, 20]);
      });

      it('uses seasonal condition data when it is loaded', async () => {
        const state = await appWith({
          sport: UnitFilters.SWIMMING,
          units: [inGoodCondition(swimmingPlace(10)), swimmingPlace(11)],
          seasonalUnits: [swimmingPlace(20), inGoodCondition(swimmingPlace(21))],
        });

        expect(
          visibleIds(state, UnitFilters.SWIMMING, { status: UnitFilters.STATUS_OK }),
        ).toEqual([21]);
      });

      it('uses the sport units for a sport the seasonal data has no units of', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [skiTrack(1), skiTrack(2)],
          seasonalUnits: [swimmingPlace(20)],
        });

        expect(visibleIds(state, UnitFilters.SKIING)).toEqual([1, 2]);
        expect(visibleIds(state, UnitFilters.SWIMMING)).toEqual([20]);
      });

      it('shows nothing before any units are loaded', async () => {
        const state = stateOf(createStore());

        expect(visibleIds(state, UnitFilters.SKIING)).toEqual([]);
      });
    });

    describe('search', () => {
      it('limits results to the search matches when a search is active', async () => {
        const state = await appWith({
          sport: UnitFilters.SWIMMING,
          units: [swimmingPlace(10), swimmingPlace(11), swimmingPlace(12), swimmingPlace(13)],
          search: { isActive: true, unitResults: ['10', '12'] },
        });

        expect(visibleIds(state, UnitFilters.SWIMMING)).toEqual([10, 12]);
      });
    });
  });

  describe('selectUnitSuggestions', () => {
    it('resolves the suggested IDs to seasonal units, leaving unknown ones undefined', async () => {
      const store = createStore({ unitSuggestions: ['1', '2'] });
      const suggested = createMockUnit(1, { services: [TEST_SERVICES.SKIING] });
      await loadSeasonalUnits(store, [suggested]);

      expect(selectUnitSuggestions(stateOf(store))).toEqual([suggested, undefined]);
    });

    it('also resolves units of the given sport', async () => {
      const store = createStore({ unitSuggestions: ['1'] });
      const suggested = createMockUnit(1, { services: [TEST_SERVICES.SKIING] });
      await loadSportUnits(store, UnitFilters.SKIING, [suggested]);

      expect(selectUnitSuggestions(stateOf(store))).toEqual([undefined]);
      expect(selectUnitSuggestions(stateOf(store), UnitFilters.SKIING)).toEqual([suggested]);
    });

    it('returns the same array while nothing it depends on changes', async () => {
      const store = createStore({ unitSuggestions: ['1'] });
      await loadSeasonalUnits(store, [createMockUnit(1)]);

      expect(selectUnitSuggestions(stateOf(store))).toBe(selectUnitSuggestions(stateOf(store)));
    });
  });

  describe('loading state', () => {
    const sport = UnitFilters.SKIING;
    const startSeasonalRequest = (store: TestStore) =>
      startPendingRequest(store, () => unitApi.endpoints.getAllSeasonalUnits.initiate(undefined, { forceRefetch: true }));
    const startSportRequest = (store: TestStore) =>
      startPendingRequest(store, () => unitApi.endpoints.getUnits.initiate(getSportUnitsQueryArgs(sport)!, { forceRefetch: true }));

    describe('selectIsSearchLoading', () => {
      it('is true while the seasonal units are loading', async () => {
        const store = createStore();
        await startSeasonalRequest(store);

        expect(selectIsSearchLoading(stateOf(store))).toBe(true);
      });

      it('is false once the seasonal units are loaded', async () => {
        const store = createStore();
        await loadSeasonalUnits(store, []);

        expect(selectIsSearchLoading(stateOf(store))).toBe(false);
      });

      it('is false when the seasonal units were never requested', () => {
        expect(selectIsSearchLoading(stateOf(createStore()))).toBe(false);
      });
    });

    describe('selectIsFetchingSportUnits and selectHasUnits', () => {
      it('follows the request of the sport units', async () => {
        const store = createStore();
        expect(selectIsFetchingSportUnits(stateOf(store), sport)).toBe(false);

        await startSportRequest(store);
        expect(selectIsFetchingSportUnits(stateOf(store), sport)).toBe(true);
      });

      it('counts both seasonal and sport units as data', async () => {
        const store = createStore();
        expect(selectHasUnits(stateOf(store), sport)).toBe(false);

        await loadSportUnits(store, sport, [createMockUnit(1)]);
        expect(selectHasUnits(stateOf(store), sport)).toBe(true);

        const another = createStore();
        await loadSeasonalUnits(another, [createMockUnit(1)]);
        expect(selectHasUnits(stateOf(another), sport)).toBe(true);
      });
    });

    describe('selectIsMapLoading', () => {
      it.each([
        { description: 'no data is available and seasonal units are loading', seasonalData: false, sportData: false, fetchingSport: false, loadingSeasonal: true, expected: true },
        { description: 'no data is available and sport units are fetching', seasonalData: false, sportData: false, fetchingSport: true, loadingSeasonal: false, expected: true },
        { description: 'no data is available and both are loading', seasonalData: false, sportData: false, fetchingSport: true, loadingSeasonal: true, expected: true },
        { description: 'no data is available but nothing is loading', seasonalData: false, sportData: false, fetchingSport: false, loadingSeasonal: false, expected: false },
        { description: 'seasonal data is available even if loading', seasonalData: true, sportData: false, fetchingSport: true, loadingSeasonal: true, expected: false },
        { description: 'sport data is available even if loading', seasonalData: false, sportData: true, fetchingSport: true, loadingSeasonal: true, expected: false },
        { description: 'both types of data are available', seasonalData: true, sportData: true, fetchingSport: false, loadingSeasonal: false, expected: false },
        { description: 'both types of data are available even if loading', seasonalData: true, sportData: true, fetchingSport: true, loadingSeasonal: true, expected: false },
      ])(
        'is $expected when $description',
        async ({ seasonalData, sportData, fetchingSport, loadingSeasonal, expected }) => {
          const store = createStore();
          if (seasonalData) await loadSeasonalUnits(store, [createMockUnit(1)]);
          if (sportData) await loadSportUnits(store, sport, [createMockUnit(2)]);
          if (loadingSeasonal) await startSeasonalRequest(store);
          if (fetchingSport) await startSportRequest(store);

          expect(selectIsMapLoading(stateOf(store), sport)).toBe(expected);
        },
      );
    });
  });
});
