import { normalize, schema } from "normalizr";

import { apiSlice } from "../../api/apiSlice";
import { getOnSeasonServices, getServicesForSport } from "../../service/serviceHelpers";
import { NormalizedUnitSchema, SportFilter, Unit } from "../types";
import { UnitFilters, unitSchema } from "../unitConstants";

// Common parameters for unit API requests
const UNIT_API_COMMON_PARAMS = {
  only: "id,name,location,street_address,address_zip,extensions,services,municipality,phone,www,description,picture_url,extra",
  include: "observations,connections",
  geometry: "true",
  page_size: 100,
} as const;

// Pages beyond the first are requested in parallel, at most this many at once
const PAGE_REQUEST_CONCURRENCY = 4;

type UnitsPage = {
  results: Unit[];
  count?: number;
  next?: string | null;
};

// Helper function to fetch all paginated results.
// The first page tells how many pages there are, so the rest can be fetched in
// parallel. Without a usable `count`, the pages are followed one by one through
// their `next` links.
export const fetchAllPaginatedResults = async (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  baseQuery: any,
  initialUrl: string,
  initialParams: Record<string, string | number | boolean>,
// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<{ data?: NormalizedUnitSchema; error?: any }> => {
  const first = await baseQuery({ url: initialUrl, params: initialParams });

  if (first.error) {
    return { error: first.error };
  }

  const firstPage = first.data as UnitsPage;
  const pages: Unit[][] = [firstPage.results];

  // The first page is full when there are more, so its size is the page size
  // the API really uses, whatever was requested
  const pageSize = firstPage.results.length;
  const pageCount =
    firstPage.next && pageSize > 0 && Number.isFinite(firstPage.count)
      ? Math.ceil((firstPage.count as number) / pageSize)
      : undefined;

  if (firstPage.next && pageCount === undefined) {
    let nextUrl: string | null | undefined = firstPage.next;

    while (nextUrl) {
      const result = await baseQuery(nextUrl);

      if (result.error) {
        return { error: result.error };
      }

      const page = result.data as UnitsPage;
      pages.push(page.results);
      nextUrl = page.next;
    }
  } else if (pageCount !== undefined) {
    let failure: { error: unknown } | undefined;
    let nextPageNumber = 2;

    const fetchPagesUntilDone = async () => {
      while (!failure && nextPageNumber <= pageCount) {
        const pageNumber = nextPageNumber++;
        const result = await baseQuery({
          url: initialUrl,
          params: { ...initialParams, page: pageNumber },
        });

        if (result.error) {
          failure ??= { error: result.error };
          return;
        }

        pages[pageNumber - 1] = (result.data as UnitsPage).results;
      }
    };

    await Promise.all(
      Array.from(
        { length: Math.min(PAGE_REQUEST_CONCURRENCY, pageCount - 1) },
        fetchPagesUntilDone,
      ),
    );

    if (failure) {
      return failure;
    }
  }

  return {
    data: normalize(pages.flat(), new schema.Array(unitSchema)),
  };
};

// RTK Query endpoint for fetching units
export const unitApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Query for getting units based on specific services (for map display)
    getUnits: builder.query<NormalizedUnitSchema, { services?: number[]; division?: string } | void>({
      queryFn: async (params, api, _options, baseQuery) => {
        const { services, ...otherParams } = params ?? {};
        const servicesToUse = services && services.length > 0 
          ? services 
          : getOnSeasonServices();

        return fetchAllPaginatedResults(baseQuery, "unit/", {
          service: servicesToUse.join(","),
          ...UNIT_API_COMMON_PARAMS,
          ...otherParams,
        });
      },
    }),

    // Query for getting ALL seasonal units (for search suggestions)
    getAllSeasonalUnits: builder.query<NormalizedUnitSchema, void>({
      queryFn: async (params, api, _options, baseQuery) => {
        return fetchAllPaginatedResults(baseQuery, "unit/", {
          service: getOnSeasonServices().join(","),
          ...UNIT_API_COMMON_PARAMS,
        });
      },
    }),

    // Query for getting a single unit by ID
    getUnitById: builder.query<Unit, string>({
      query: (unitId) => ({
        url: `unit/${unitId}/`,
        params: {
          ...UNIT_API_COMMON_PARAMS,
          geometry_3d: "true",
        },
      }),
      // Cache for 5 minutes
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useGetUnitsQuery, useLazyGetUnitsQuery, useGetAllSeasonalUnitsQuery, useGetUnitByIdQuery } = unitApi;

// Query arguments of the units fetched for the selected sport: its on-season
// services plus the supporting (hiking) services. The result is `undefined`
// when nothing is on season. Both the fetching hook and the selectors that read
// the cached result must use this, so they address the same cache entry.
export const getSportUnitsQueryArgs = (sport: SportFilter) => {
  const onSeasonServices = getOnSeasonServices();
  const services = [
    ...getServicesForSport(sport),
    ...getServicesForSport(UnitFilters.HIKING),
  ]
    .filter((serviceId) => onSeasonServices.includes(serviceId))
    .sort((a, b) => a - b);

  return services.length > 0 ? { services } : undefined;
};
