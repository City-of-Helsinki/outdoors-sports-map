import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AppState } from '../../../app/types';
import { UnitServices } from '../../../service/serviceConstants';
import { SportFilter, Unit } from '../../types';
import { UnitConnectionTags, UnitFilters, UnitFilterValues } from '../../unitConstants';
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
  UnitStore,
  createMockUnit,
  createTranslatableString,
  createUnitStore,
  loadSeasonalUnits,
  loadSportUnits,
  unitStoreState,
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

// Starts a request that never finishes, so the query stays pending
const startPendingRequest = async (
  store: UnitStore,
  request: () => Parameters<UnitStore['dispatch']>[0],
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
      const store = createUnitStore();
      await loadSeasonalUnits(store, [testUnit]);

      expect(selectUnitById(unitStoreState(store), '123')).toEqual(testUnit);
    });

    it('accepts a numeric ID', async () => {
      const store = createUnitStore();
      await loadSeasonalUnits(store, [testUnit]);

      expect(selectUnitById(unitStoreState(store), 123)).toEqual(testUnit);
    });

    it('falls back to the units of the given sport', async () => {
      const store = createUnitStore();
      await loadSportUnits(store, UnitFilters.SKIING, [testUnit]);

      expect(selectUnitById(unitStoreState(store), '123')).toBeUndefined();
      expect(selectUnitById(unitStoreState(store), '123', UnitFilters.SKIING)).toEqual(testUnit);
    });

    it('returns undefined for a non-existent or missing ID', async () => {
      const store = createUnitStore();
      await loadSeasonalUnits(store, [testUnit]);

      expect(selectUnitById(unitStoreState(store), '999')).toBeUndefined();
      expect(selectUnitById(unitStoreState(store), undefined)).toBeUndefined();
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
      const store = createUnitStore(search);
      await loadSportUnits(store, sport, units);
      if (seasonalUnits) {
        await loadSeasonalUnits(store, seasonalUnits);
      }
      return unitStoreState(store);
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
      it('shows the seasonal units when they are loaded', async () => {
        const state = await appWith({
          sport: UnitFilters.SKIING,
          units: [skiTrack(1), skiTrack(2)],
          seasonalUnits: [skiTrack(20)],
        });

        expect(visibleIds(state, UnitFilters.SKIING)).toEqual([20]);
      });

      it('shows nothing before any units are loaded', async () => {
        const state = unitStoreState(createUnitStore());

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
      const store = createUnitStore({ unitSuggestions: ['1', '2'] });
      const suggested = createMockUnit(1, { services: [TEST_SERVICES.SKIING] });
      await loadSeasonalUnits(store, [suggested]);

      expect(selectUnitSuggestions(unitStoreState(store))).toEqual([suggested, undefined]);
    });

    it('also resolves units of the given sport', async () => {
      const store = createUnitStore({ unitSuggestions: ['1'] });
      const suggested = createMockUnit(1, { services: [TEST_SERVICES.SKIING] });
      await loadSportUnits(store, UnitFilters.SKIING, [suggested]);

      expect(selectUnitSuggestions(unitStoreState(store))).toEqual([undefined]);
      expect(selectUnitSuggestions(unitStoreState(store), UnitFilters.SKIING)).toEqual([suggested]);
    });

    it('returns the same array while nothing it depends on changes', async () => {
      const store = createUnitStore({ unitSuggestions: ['1'] });
      await loadSeasonalUnits(store, [createMockUnit(1)]);

      expect(selectUnitSuggestions(unitStoreState(store))).toBe(selectUnitSuggestions(unitStoreState(store)));
    });
  });

  describe('loading state', () => {
    const sport = UnitFilters.SKIING;
    const startSeasonalRequest = (store: UnitStore) =>
      startPendingRequest(store, () => unitApi.endpoints.getAllSeasonalUnits.initiate(undefined, { forceRefetch: true }));
    const startSportRequest = (store: UnitStore) =>
      startPendingRequest(store, () => unitApi.endpoints.getUnits.initiate(getSportUnitsQueryArgs(sport)!, { forceRefetch: true }));

    describe('selectIsSearchLoading', () => {
      it('is true while the seasonal units are loading', async () => {
        const store = createUnitStore();
        await startSeasonalRequest(store);

        expect(selectIsSearchLoading(unitStoreState(store))).toBe(true);
      });

      it('is false once the seasonal units are loaded', async () => {
        const store = createUnitStore();
        await loadSeasonalUnits(store, []);

        expect(selectIsSearchLoading(unitStoreState(store))).toBe(false);
      });

      it('is false when the seasonal units were never requested', () => {
        expect(selectIsSearchLoading(unitStoreState(createUnitStore()))).toBe(false);
      });
    });

    describe('selectIsFetchingSportUnits and selectHasUnits', () => {
      it('follows the request of the sport units', async () => {
        const store = createUnitStore();
        expect(selectIsFetchingSportUnits(unitStoreState(store), sport)).toBe(false);

        await startSportRequest(store);
        expect(selectIsFetchingSportUnits(unitStoreState(store), sport)).toBe(true);
      });

      it('counts both seasonal and sport units as data', async () => {
        const store = createUnitStore();
        expect(selectHasUnits(unitStoreState(store), sport)).toBe(false);

        await loadSportUnits(store, sport, [createMockUnit(1)]);
        expect(selectHasUnits(unitStoreState(store), sport)).toBe(true);

        const another = createUnitStore();
        await loadSeasonalUnits(another, [createMockUnit(1)]);
        expect(selectHasUnits(unitStoreState(another), sport)).toBe(true);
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
          const store = createUnitStore();
          if (seasonalData) await loadSeasonalUnits(store, [createMockUnit(1)]);
          if (sportData) await loadSportUnits(store, sport, [createMockUnit(2)]);
          if (loadingSeasonal) await startSeasonalRequest(store);
          if (fetchingSport) await startSportRequest(store);

          expect(selectIsMapLoading(unitStoreState(store), sport)).toBe(expected);
        },
      );
    });
  });
});
