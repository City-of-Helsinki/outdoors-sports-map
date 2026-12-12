import { createSelector } from "@reduxjs/toolkit";
import { QueryStatus } from "@reduxjs/toolkit/query";
import intersection from "lodash/intersection";
import keys from "lodash/keys";
import union from "lodash/union";

import {
  selectIsActive,
  selectUnitResultIDs,
  selectUnitSuggestionIDs,
} from "./searchSlice";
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
import {
  HikingFilters,
  QualityEnum,
  SkiingFilters,
  UnitFilters,
  UnitFilterValues,
} from "../unitConstants";
import {
  enumerableQuality,
  getDefaultSportFilter,
  getDefaultStatusFilter,
  getFilteredUnitsBySportSpecification,
  getNoneHikingUnit,
  getUnitQuality,
  handleUnitConditionUpdates,
} from "../unitHelpers";

type UnitIdLists = Record<SportFilter | typeof UnitFilters.STATUS_OK, string[]>;

// Everything the app needs from one unit query result
type UnitSource = {
  byId: Record<string, Unit>;
  ids: string[];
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

const EMPTY_SOURCE: UnitSource = {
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

// All on-season units, used as the primary source
const selectSeasonalResult = unitApi.endpoints.getAllSeasonalUnits.select();

const selectSeasonalSource = (state: AppState) =>
  getSource(selectSeasonalResult(state).data);

// Units fetched for the selected sport, used when the seasonal ones are missing
const selectSportResult = (state: AppState, sport: SportFilter) => {
  const queryArgs = getSportUnitsQueryArgs(sport);

  return queryArgs ? unitApi.endpoints.getUnits.select(queryArgs)(state) : undefined;
};

const selectSportSource = (state: AppState, sport: SportFilter) =>
  getSource(selectSportResult(state, sport)?.data);

export const selectUnitById = (
  state: AppState,
  unitId: string | number | undefined,
  sport?: SportFilter,
): Unit | undefined => {
  const id = String(unitId);

  return (
    selectSeasonalSource(state).byId[id] ??
    (sport ? selectSportSource(state, sport).byId[id] : undefined)
  );
};

// Seasonal IDs are used when loaded; otherwise fall back to the sport ones.
const preferSeasonalIds = (seasonalIds: string[], sportIds: string[]) =>
  seasonalIds.length > 0 ? seasonalIds : sportIds;

const includesAnyFilter = (
  sportSpecification: string,
  filters: readonly string[],
) => sportSpecification.split(",").some((filter) => filters.includes(filter));

// Narrows IDs by the selected sub-filters (e.g. "traditional,cooking").
// Without a hiking sub-filter, only units matching the selected filters stay.
// With one, the list also contains hiking units: those must match a selected
// filter, while the sport's own units stay (narrowed only by skiing filters).
const applySportSpecification = (
  visibleUnitIds: string[],
  units: { byId: Record<string, Unit> },
  sportSpecification: string,
): string[] => {
  if (!sportSpecification) {
    return visibleUnitIds;
  }

  const specificationMatchedIds = getFilteredUnitsBySportSpecification(
    visibleUnitIds,
    units,
    sportSpecification,
  );

  if (!includesAnyFilter(sportSpecification, HikingFilters)) {
    return intersection(visibleUnitIds, specificationMatchedIds);
  }

  const nonHikingUnitIds = getNoneHikingUnit(visibleUnitIds, units);
  const filteredNonHikingUnitIds = includesAnyFilter(
    sportSpecification,
    SkiingFilters,
  )
    ? getFilteredUnitsBySportSpecification(
        nonHikingUnitIds,
        units,
        sportSpecification,
      )
    : nonHikingUnitIds;

  return union(filteredNonHikingUnitIds, specificationMatchedIds);
};

// Units shown for the current filters, applied in order: sport (plus hiking
// units when a hiking sub-filter is active) → status → sub-filters → search
const getVisibleUnits = (
  seasonal: UnitSource,
  forSport: UnitSource,
  sport: SportFilter,
  status: UnitFilterValues,
  sportSpecification: string,
  isSearchActive: boolean,
  unitResultIDs: string[],
): Unit[] => {
  const idsFor = (list: keyof UnitIdLists) =>
    preferSeasonalIds(seasonal.idLists[list], forSport.idLists[list]);

  const sportUnitIds = includesAnyFilter(sportSpecification, HikingFilters)
    ? idsFor(sport).concat(idsFor(UnitFilters.HIKING))
    : idsFor(sport);
  const statusUnitIds =
    status === UnitFilters.STATUS_OK
      ? intersection(sportUnitIds, idsFor(UnitFilters.STATUS_OK))
      : sportUnitIds;

  // Seasonal entities take precedence over sport ones with the same ID
  const byId = { ...forSport.byId, ...seasonal.byId };
  const specificationUnitIds = applySportSpecification(
    statusUnitIds,
    { byId },
    sportSpecification,
  );
  const visibleUnitIds = isSearchActive
    ? intersection(specificationUnitIds, unitResultIDs)
    : specificationUnitIds;

  return visibleUnitIds.map((id) => byId[id]).filter(Boolean);
};

// selectVisibleUnits(state, sport?, status?, sportSpecification?)
// Every input selector receives all arguments and picks the one it needs.
const selectSportArg = (
  _state: AppState,
  sport: SportFilter = getDefaultSportFilter(),
) => sport;
const selectStatusArg = (
  _state: AppState,
  _sport?: SportFilter,
  status: UnitFilterValues = getDefaultStatusFilter(),
) => status;
const selectSportSpecificationArg = (
  _state: AppState,
  _sport?: SportFilter,
  _status?: UnitFilterValues,
  sportSpecification: string = "",
) => sportSpecification;

export const selectVisibleUnits = createSelector(
  [
    selectSeasonalSource,
    (state: AppState, sport: SportFilter = getDefaultSportFilter()) =>
      selectSportSource(state, sport),
    selectSportArg,
    selectStatusArg,
    selectSportSpecificationArg,
    selectIsActive,
    selectUnitResultIDs,
  ],
  getVisibleUnits,
);

// Entries are undefined for suggested units that are not loaded
export const selectUnitSuggestions = createSelector(
  [
    selectUnitSuggestionIDs,
    selectSeasonalSource,
    (state: AppState, sport?: SportFilter) =>
      sport ? selectSportSource(state, sport) : EMPTY_SOURCE,
  ],
  (suggestionIds, seasonal, forSport): Array<Unit | undefined> =>
    suggestionIds.map((id) => seasonal.byId[id] ?? forSport.byId[id]),
);

// True when any unit data is available for the sport (or season)
export const selectHasUnits = (state: AppState, sport: SportFilter) =>
  selectSeasonalSource(state).ids.length > 0 ||
  selectSportSource(state, sport).ids.length > 0;

export const selectIsFetchingSportUnits = (state: AppState, sport: SportFilter) =>
  selectSportResult(state, sport)?.status === QueryStatus.pending;

// Selector for search loading - tracks getAllSeasonalUnits query
export const selectIsSearchLoading = (state: AppState) =>
  selectSeasonalResult(state).isLoading;

// Selector for map loading - shows when there's no data available and data is loading
export const selectIsMapLoading = (state: AppState, sport: SportFilter) =>
  !selectHasUnits(state, sport) &&
  (selectSeasonalResult(state).isLoading ||
    selectIsFetchingSportUnits(state, sport));
