import { combineReducers } from "redux";

import { apiSlice } from "../api/apiSlice";
import mapReducer from "../map/state/mapSlice";
import searchReducer from "../unit/state/searchSlice";

const createRootReducer = () =>
  combineReducers({
    [apiSlice.reducerPath]: apiSlice.reducer,
    map: mapReducer,
    search: searchReducer,
  });

export default createRootReducer;
