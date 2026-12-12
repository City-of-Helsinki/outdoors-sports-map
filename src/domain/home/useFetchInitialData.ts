import { useEffect, useRef, useMemo } from "react";

import useSearch from "../../common/hooks/useSearch";
import { AppSearch } from "../app/types";
import useAppSearch from "../app/useAppSearch";
import useIsUnitBrowserSearchView from "../app/useIsUnitBrowserSearchView";
import { useGetServicesQuery } from "../service/state/serviceSlice";
import { useLazySearchUnitsQuery } from "../unit/state/searchSlice";
import {
  getSportUnitsQueryArgs,
  useGetAllSeasonalUnitsQuery,
  useGetUnitsQuery,
} from "../unit/state/unitApi";

function useFetchInitialData() {
  const isFirstRender = useRef<boolean>(true);
  const search = useSearch<AppSearch>();
  const { sport } = useAppSearch();
  const isUnitSearchOpen = useIsUnitBrowserSearchView();
  const [triggerSearchUnits] = useLazySearchUnitsQuery();

  // Memoize query parameters to avoid cache misses
  const queryArgs = useMemo(() => getSportUnitsQueryArgs(sport), [sport]);

  // Fetch services first
  useGetServicesQuery();

  // Fetch ALL seasonal units (for search suggestions)
  useGetAllSeasonalUnitsQuery();

  // Fetch units for current sport selection (for map display)
  useGetUnitsQuery(queryArgs, { skip: !queryArgs });

  useEffect(() => {
    if (isFirstRender.current) {
      const { q, ...params } = search;
      if (isUnitSearchOpen && q) {
        triggerSearchUnits({ input: q, params });
      }
    }
  }, [triggerSearchUnits, isUnitSearchOpen, search]);

  useEffect(() => {
    isFirstRender.current = false;
  }, []);
}

export default useFetchInitialData;
