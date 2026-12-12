import { RootState } from "../store/createStore";
import { SortKey, SportFilter, StatusFilter } from "../unit/types";

export type AppState = RootState;

export type QueryValue = string | Array<string>;

export type Address = {
  location: {
    coordinates: [number, number];
  };
};

export type AppSearch = {
  q?: string;
  sport?: SportFilter;
  status?: StatusFilter;
  sportSpecification?: string;
  sortKey?: SortKey;
  maxUnitCount?: string;
};

export type AppSearchLocationState = {
  search?: AppSearch;
  previous?: string;
};