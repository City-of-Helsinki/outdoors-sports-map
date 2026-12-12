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

// Helper function to fetch all paginated results
export const fetchAllPaginatedResults = async (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  baseQuery: any,
  initialUrl: string,
  initialParams: Record<string, string | number | boolean>,
// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<{ data?: NormalizedUnitSchema; error?: any }> => {
  let allResults: Unit[] = [];
  let nextUrl: string | null | undefined = initialUrl;

  while (nextUrl) {
    // Build params only for the first request; subsequent requests use the next URL
    const isFirstRequest = nextUrl === initialUrl;
    const result = await baseQuery(
      isFirstRequest
        ? {
            url: nextUrl,
            params: initialParams,
          }
        : nextUrl
    );

    if (result.error) {
      return { error: result.error };
    }

    const responseData = result.data as { results: Unit[]; next?: string | null };
    allResults = [...allResults, ...responseData.results];
    
    // Use the 'next' field from the API response for subsequent pages
    nextUrl = responseData.next;
  }

  return {
    data: normalize(allResults, new schema.Array(unitSchema)),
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
