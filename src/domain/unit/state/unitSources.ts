import { createSelector } from "@reduxjs/toolkit";
import keys from "lodash/keys";

import { getSportUnitsQueryArgs, unitApi } from "./unitApi";
import { AppState } from "../../app/types";
import {
  IceSkatingServices,
  IceSwimmingServices,
  SkiingServices,
  SleddingServices,
  SupportingServices,
  SwimmingServices,
} from "../../service/serviceConstants";
import { NormalizedUnitSchema, SportFilter, Unit } from "../types";
import { QualityEnum, UnitFilters } from "../unitConstants";
import {
  enumerableQuality,
  getUnitQuality,
  handleUnitConditionUpdates,
} from "../unitHelpers";

/**
 * Where the app's units come from
 *
 * Two queries load units:
 * - the seasonal query: every unit that is on season. This is the primary
 *   source.
 * - the sport query: the units of the selected sport. It is smaller, so it is
 *   ready sooner, and it is what the app shows if the seasonal query fails.
 *
 * `selectKnownUnits` combines them into a single `UnitSource`, so the code that
 * filters units never needs to know which query a unit came from.
 */

type UnitIdLists = Record<SportFilter | typeof UnitFilters.STATUS_OK, string[]>;

// Everything the app needs from one or more unit query results
export type UnitSource = {
  // Units with their condition brought up to date
  byId: Record<string, Unit>;
  ids: string[];
  // IDs of the units of each sport, and of those in good condition
  idLists: UnitIdLists;
};

const idsOfUnits = (
  units: Record<string, Unit>,
  predicate: (unit: Unit) => boolean,
) => keys(units).filter((id) => units[id] && predicate(units[id]));

const hasAnyService = (unit: Unit, services: number[]) =>
  Boolean(unit.services?.some((service) => services.includes(service)));

const getIdLists = (units: Record<string, Unit>): UnitIdLists => ({
  [UnitFilters.ICE_SKATING]: idsOfUnits(units, (unit) => hasAnyService(unit, IceSkatingServices)),
  [UnitFilters.SKIING]: idsOfUnits(units, (unit) => hasAnyService(unit, SkiingServices)),
  [UnitFilters.SWIMMING]: idsOfUnits(units, (unit) => hasAnyService(unit, SwimmingServices)),
  [UnitFilters.ICE_SWIMMING]: idsOfUnits(units, (unit) => hasAnyService(unit, IceSwimmingServices)),
  [UnitFilters.SLEDDING]: idsOfUnits(units, (unit) => hasAnyService(unit, SleddingServices)),
  [UnitFilters.HIKING]: idsOfUnits(units, (unit) => hasAnyService(unit, SupportingServices)),
  [UnitFilters.STATUS_OK]: idsOfUnits(
    units,
    (unit) =>
      Boolean(unit.observations) &&
      enumerableQuality(getUnitQuality(unit)) <= QualityEnum.satisfactory,
  ),
});

export const EMPTY_SOURCE: UnitSource = {
  byId: {},
  ids: [],
  idLists: getIdLists({}),
};

const sourceCache = new WeakMap<NormalizedUnitSchema, UnitSource>();

// Derived once per query result and cached for as long as the result lives.
// Condition updates depend on the current time and translations, so they are
// applied here, outside of any reducer.
// The id lists (including "status ok") are built from the units as received,
// before condition updates, so a unit whose observation has gone stale is still
// listed as "status ok" while it is displayed with the updated condition.
const getSource = (data?: NormalizedUnitSchema): UnitSource => {
  const receivedUnits = data?.entities.unit as unknown as
    | Record<string, Unit>
    | undefined;

  if (!data || !receivedUnits) {
    return EMPTY_SOURCE;
  }

  let source = sourceCache.get(data);
  if (!source) {
    source = {
      byId: handleUnitConditionUpdates(receivedUnits) as Record<string, Unit>,
      ids: data.result.map(String),
      idLists: getIdLists(receivedUnits),
    };
    sourceCache.set(data, source);
  }

  return source;
};

// Seasonal IDs are used when there are any; otherwise the sport ones
const preferSeasonalIds = (seasonalIds: string[], sportIds: string[]) =>
  seasonalIds.length > 0 ? seasonalIds : sportIds;

// Each list is taken from the seasonal source when it has units for it, and
// from the sport source otherwise. Units themselves come from the seasonal
// source when they are in both.
const mergeSources = (seasonal: UnitSource, forSport: UnitSource): UnitSource => {
  const idLists = Object.fromEntries(
    (Object.keys(seasonal.idLists) as Array<keyof UnitIdLists>).map((list) => [
      list,
      preferSeasonalIds(seasonal.idLists[list], forSport.idLists[list]),
    ]),
  ) as UnitIdLists;

  return {
    byId: { ...forSport.byId, ...seasonal.byId },
    ids: preferSeasonalIds(seasonal.ids, forSport.ids),
    idLists,
  };
};

export const selectSeasonalResult = unitApi.endpoints.getAllSeasonalUnits.select();

export const selectSportResult = (state: AppState, sport?: SportFilter) => {
  const queryArgs = sport ? getSportUnitsQueryArgs(sport) : undefined;

  return queryArgs ? unitApi.endpoints.getUnits.select(queryArgs)(state) : undefined;
};

const selectSeasonalSource = (state: AppState) =>
  getSource(selectSeasonalResult(state).data);

const selectSportSource = (state: AppState, sport?: SportFilter) =>
  getSource(selectSportResult(state, sport)?.data);

// All units the app knows about. Without a sport, only the seasonal units.
export const selectKnownUnits = createSelector(
  [selectSeasonalSource, selectSportSource],
  mergeSources,
);
