import isEmpty from "lodash/isEmpty";

import { selectIsFetchingService, selectServicesState } from "../../service/state/serviceSlice";
import {
  selectHasUnits,
  selectIsFetchingSportUnits,
} from "../../unit/state/unitSelectors";
import type { SportFilter } from "../../unit/types";
import type { AppState } from "../types";

export const selectIsLoading = (state: AppState, sport: SportFilter): boolean => {
  const hasServiceData = !isEmpty(selectServicesState(state).all);

  // Not loading if we have any data available (specific or seasonal)
  return (
    (selectIsFetchingSportUnits(state, sport) && !selectHasUnits(state, sport)) ||
    (selectIsFetchingService(state) && !hasServiceData)
  );
};
