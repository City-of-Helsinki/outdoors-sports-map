import { createSelector } from "@reduxjs/toolkit";
import { QueryStatus } from "@reduxjs/toolkit/query";
import intersection from "lodash/intersection";
import union from "lodash/union";

import {
  selectIsActive,
  selectUnitResultIDs,
  selectUnitSuggestionIDs,
} from "./searchSlice";
import {
  UnitSource,
  selectKnownUnits,
  selectSeasonalResult,
  selectSportResult,
} from "./unitSources";
import { AppState } from "../../app/types";
import { SportFilter, Unit } from "../types";
import {
  HikingFilters,
  SkiingFilters,
  UnitFilters,
  UnitFilterValues,
} from "../unitConstants";
import {
  getDefaultSportFilter,
  getDefaultStatusFilter,
  getFilteredUnitsBySportSpecification,
  getNoneHikingUnit,
} from "../unitHelpers";

export const selectUnitById = (
  state: AppState,
  unitId: string | number | undefined,
  sport?: SportFilter,
): Unit | undefined => selectKnownUnits(state, sport).byId[String(unitId)];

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
  units: Pick<UnitSource, "byId">,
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

// Units shown for the current filters, applied in order:
// 1. sport (plus the hiking units when a hiking sub-filter is active)
// 2. status ("status ok" keeps only units in good enough condition)
// 3. sub-filters
// 4. search results, when a search is active
const getVisibleUnits = (
  knownUnits: UnitSource,
  sport: SportFilter,
  status: UnitFilterValues,
  sportSpecification: string,
  isSearchActive: boolean,
  searchResultIds: string[],
): Unit[] => {
  const { byId, idLists } = knownUnits;

  const sportIds = includesAnyFilter(sportSpecification, HikingFilters)
    ? idLists[sport].concat(idLists[UnitFilters.HIKING])
    : idLists[sport];
  const statusIds =
    status === UnitFilters.STATUS_OK
      ? intersection(sportIds, idLists[UnitFilters.STATUS_OK])
      : sportIds;
  const specificationIds = applySportSpecification(
    statusIds,
    knownUnits,
    sportSpecification,
  );
  const visibleIds = isSearchActive
    ? intersection(specificationIds, searchResultIds)
    : specificationIds;

  return visibleIds.map((id) => byId[id]).filter(Boolean);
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
    (state: AppState, sport: SportFilter = getDefaultSportFilter()) =>
      selectKnownUnits(state, sport),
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
  [selectUnitSuggestionIDs, selectKnownUnits],
  (suggestionIds, knownUnits): Array<Unit | undefined> =>
    suggestionIds.map((id) => knownUnits.byId[id]),
);

// True when any unit data is available for the sport (or season)
export const selectHasUnits = (state: AppState, sport: SportFilter) =>
  selectKnownUnits(state, sport).ids.length > 0;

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
