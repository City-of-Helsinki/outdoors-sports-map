import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { UnitServices } from '../../../service/serviceConstants';
import { SportFilter, Unit } from '../../types';
import { UnitFilters } from '../../unitConstants';
import { clearSearch } from '../searchSlice';
import { selectKnownUnits } from '../unitSources';
import {
  createMockUnit,
  createUnitStore,
  loadSeasonalUnits,
  loadSportUnits,
  unitStoreState,
} from '../../../../tests/testUtils';
import { unitApi } from '../unitApi';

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

const NOW = new Date('2024-01-15T12:00:00Z');
const DAY = 24 * 60 * 60 * 1000;

const unitOfType = (id: number, service: number, overrides: Partial<Unit> = {}) =>
  createMockUnit(id, { services: [service], connections: [], ...overrides });

const skiTrack = (id: number, overrides: Partial<Unit> = {}) =>
  unitOfType(id, UnitServices.SKI_TRACK, overrides);
const iceSkatingField = (id: number) => unitOfType(id, UnitServices.ICE_SKATING_FIELD);
const swimmingPlace = (id: number) => unitOfType(id, UnitServices.SWIMMING_PLACE);
const campsite = (id: number) => unitOfType(id, UnitServices.CAMPING);

// A ski track whose condition was reported the given number of days ago
const withConditionFrom = (unit: Unit, daysAgo: number, quality = 'good'): Unit => ({
  ...unit,
  observations: [{
    id: 1,
    unit: unit.id,
    property: 'ski_trail_condition',
    primary: true,
    quality,
    value: quality,
    time: new Date(NOW.getTime() - daysAgo * DAY).toISOString(),
    expiration_time: null,
    name: { fi: quality, sv: quality, en: quality },
  }] as unknown as Unit['observations'],
});

const idsOf = (units: Record<string, Unit>) => Object.keys(units).map(Number);

describe('unitSources', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('selectKnownUnits', () => {
    describe('from one query result', () => {
      it('knows nothing before any units are loaded', () => {
        const known = selectKnownUnits(unitStoreState(createUnitStore()), UnitFilters.SKIING);

        expect(known.byId).toEqual({});
        expect(known.ids).toEqual([]);
        expect(known.idLists[UnitFilters.SKIING]).toEqual([]);
      });

      it('knows nothing when the result has no units', async () => {
        const store = createUnitStore();
        await store.dispatch(
          unitApi.util.upsertQueryData('getAllSeasonalUnits', undefined, {
            entities: {},
            result: [],
          } as never),
        );

        expect(selectKnownUnits(unitStoreState(store)).byId).toEqual({});
      });

      it('lists the IDs of the result as strings, in the order of the result', async () => {
        const store = createUnitStore();
        await loadSeasonalUnits(store, [skiTrack(3), skiTrack(1), swimmingPlace(2)]);

        expect(selectKnownUnits(unitStoreState(store)).ids).toEqual(['3', '1', '2']);
      });

      it('sorts the units into lists by their services', async () => {
        const store = createUnitStore();
        await loadSeasonalUnits(store, [
          skiTrack(1),
          iceSkatingField(2),
          swimmingPlace(3),
          campsite(4),
          unitOfType(5, UnitServices.SKI_TRACK, { services: [UnitServices.SKI_TRACK, UnitServices.CAMPING] }),
        ]);

        const { idLists } = selectKnownUnits(unitStoreState(store));

        expect(idLists[UnitFilters.SKIING]).toEqual(['1', '5']);
        expect(idLists[UnitFilters.ICE_SKATING]).toEqual(['2']);
        expect(idLists[UnitFilters.SWIMMING]).toEqual(['3']);
        expect(idLists[UnitFilters.HIKING]).toEqual(['4', '5']);
        expect(idLists[UnitFilters.SLEDDING]).toEqual([]);
      });

      describe('condition', () => {
        it('lists units in good or satisfactory condition as "status ok"', async () => {
          const store = createUnitStore();
          await loadSeasonalUnits(store, [
            withConditionFrom(skiTrack(1), 1, 'good'),
            withConditionFrom(skiTrack(2), 1, 'satisfactory'),
            withConditionFrom(skiTrack(3), 1, 'unusable'),
            withConditionFrom(skiTrack(4), 1, 'unknown'),
            skiTrack(5),
          ]);

          expect(selectKnownUnits(unitStoreState(store)).idLists[UnitFilters.STATUS_OK]).toEqual(['1', '2']);
        });

        it('brings the condition of units up to date', async () => {
          const store = createUnitStore();
          await loadSeasonalUnits(store, [
            withConditionFrom(skiTrack(1), 1),
            withConditionFrom(skiTrack(2), 12),
          ]);

          const { byId } = selectKnownUnits(unitStoreState(store));

          expect(byId['1'].observations).toHaveLength(1);
          expect(byId['2'].observations).toHaveLength(2);
          expect(byId['2'].observations?.[0].quality).toBe('unknown');
        });

        it('builds "status ok" from the condition as received, not the updated one', async () => {
          const store = createUnitStore();
          await loadSeasonalUnits(store, [withConditionFrom(skiTrack(1), 12, 'good')]);

          const { byId, idLists } = selectKnownUnits(unitStoreState(store));

          // The unit is shown as unknown, yet it still counts as "status ok"
          expect(byId['1'].observations?.[0].quality).toBe('unknown');
          expect(idLists[UnitFilters.STATUS_OK]).toEqual(['1']);
        });

        it('does not change the units that were received', async () => {
          const store = createUnitStore();
          await loadSeasonalUnits(store, [withConditionFrom(skiTrack(1), 12)]);

          const received = unitApi.endpoints.getAllSeasonalUnits.select()(unitStoreState(store)).data;
          selectKnownUnits(unitStoreState(store));

          expect(idsOf(received!.entities.unit as unknown as Record<string, Unit>)).toEqual([1]);
          expect((received!.entities.unit as unknown as Record<string, Unit>)['1'].observations).toHaveLength(1);
        });
      });
    });

    describe('merging the seasonal and the sport units', () => {
      const sport: SportFilter = UnitFilters.SKIING;

      it('takes the lists of a sport from the seasonal units when they have any', async () => {
        const store = createUnitStore();
        await loadSportUnits(store, sport, [skiTrack(1), skiTrack(2)]);
        await loadSeasonalUnits(store, [skiTrack(20)]);

        expect(selectKnownUnits(unitStoreState(store), sport).idLists[UnitFilters.SKIING]).toEqual(['20']);
      });

      it('takes the lists of a sport from the sport units when the seasonal ones have none', async () => {
        const store = createUnitStore();
        await loadSportUnits(store, sport, [skiTrack(1), skiTrack(2)]);
        await loadSeasonalUnits(store, [swimmingPlace(20)]);

        const { idLists } = selectKnownUnits(unitStoreState(store), sport);

        expect(idLists[UnitFilters.SKIING]).toEqual(['1', '2']);
        expect(idLists[UnitFilters.SWIMMING]).toEqual(['20']);
      });

      it('chooses each list separately, including "status ok"', async () => {
        const store = createUnitStore();
        await loadSportUnits(store, sport, [withConditionFrom(skiTrack(1), 1)]);
        await loadSeasonalUnits(store, [withConditionFrom(skiTrack(20), 1), swimmingPlace(21)]);

        const { idLists } = selectKnownUnits(unitStoreState(store), sport);

        expect(idLists[UnitFilters.STATUS_OK]).toEqual(['20']);
        expect(idLists[UnitFilters.SWIMMING]).toEqual(['21']);
      });

      it('falls back to the sport "status ok" units when no seasonal unit is in good condition', async () => {
        const store = createUnitStore();
        await loadSportUnits(store, sport, [withConditionFrom(skiTrack(1), 1)]);
        await loadSeasonalUnits(store, [skiTrack(20)]);

        expect(selectKnownUnits(unitStoreState(store), sport).idLists[UnitFilters.STATUS_OK]).toEqual(['1']);
      });

      it('knows the units of both, preferring the seasonal unit with the same ID', async () => {
        const store = createUnitStore();
        const sportUnit = skiTrack(1, { name: { fi: 'Sport', sv: 'Sport', en: 'Sport' } });
        const seasonalUnit = skiTrack(1, { name: { fi: 'Seasonal', sv: 'Seasonal', en: 'Seasonal' } });
        await loadSportUnits(store, sport, [sportUnit, skiTrack(2)]);
        await loadSeasonalUnits(store, [seasonalUnit, swimmingPlace(20)]);

        const { byId } = selectKnownUnits(unitStoreState(store), sport);

        expect(idsOf(byId)).toEqual([1, 2, 20]);
        expect(byId['1'].name.fi).toBe('Seasonal');
      });

      it('has the seasonal IDs when there are any, the sport ones otherwise', async () => {
        const store = createUnitStore();
        await loadSportUnits(store, sport, [skiTrack(1)]);
        expect(selectKnownUnits(unitStoreState(store), sport).ids).toEqual(['1']);

        await loadSeasonalUnits(store, [skiTrack(20), swimmingPlace(21)]);
        expect(selectKnownUnits(unitStoreState(store), sport).ids).toEqual(['20', '21']);
      });

      it('knows only the seasonal units when no sport is given', async () => {
        const store = createUnitStore();
        await loadSportUnits(store, sport, [skiTrack(1)]);
        await loadSeasonalUnits(store, [swimmingPlace(20)]);

        expect(idsOf(selectKnownUnits(unitStoreState(store)).byId)).toEqual([20]);
      });

      it('knows the sport units while the seasonal ones are not loaded', async () => {
        const store = createUnitStore();
        await loadSportUnits(store, sport, [skiTrack(1)]);

        expect(idsOf(selectKnownUnits(unitStoreState(store), sport).byId)).toEqual([1]);
      });

      it('does not know the units of another sport', async () => {
        const store = createUnitStore();
        await loadSportUnits(store, UnitFilters.SWIMMING, [swimmingPlace(1)]);

        expect(selectKnownUnits(unitStoreState(store), sport).ids).toEqual([]);
      });
    });

    describe('caching', () => {
      it('returns the same result while the loaded units stay the same', async () => {
        const store = createUnitStore();
        await loadSeasonalUnits(store, [skiTrack(1)]);

        const first = selectKnownUnits(unitStoreState(store));
        const second = selectKnownUnits(unitStoreState(store));

        expect(second).toBe(first);
      });

      it('is not recomputed when other state changes', async () => {
        const store = createUnitStore({ isActive: true, unitResults: ['1'] });
        await loadSeasonalUnits(store, [skiTrack(1)]);
        const before = selectKnownUnits(unitStoreState(store));

        store.dispatch(clearSearch());

        expect(selectKnownUnits(unitStoreState(store))).toBe(before);
      });

      it('brings the condition up to date once per result, not on every read', async () => {
        const store = createUnitStore();
        await loadSeasonalUnits(store, [withConditionFrom(skiTrack(1), 12)]);

        const first = selectKnownUnits(unitStoreState(store)).byId['1'];
        vi.setSystemTime(new Date(NOW.getTime() + DAY));
        const second = selectKnownUnits(unitStoreState(store)).byId['1'];

        expect(second).toBe(first);
      });

      it('derives the units again when new results arrive', async () => {
        const store = createUnitStore();
        await loadSeasonalUnits(store, [skiTrack(1)]);
        const before = selectKnownUnits(unitStoreState(store));

        await loadSeasonalUnits(store, [skiTrack(1), skiTrack(2)]);
        const after = selectKnownUnits(unitStoreState(store));

        expect(after).not.toBe(before);
        expect(after.ids).toEqual(['1', '2']);
      });
    });
  });
});
