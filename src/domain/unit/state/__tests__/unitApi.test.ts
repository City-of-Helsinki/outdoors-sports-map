import { vi, describe, expect, it, beforeEach, afterEach } from 'vitest';
import {
  fetchAllPaginatedResults,
  getSportUnitsQueryArgs,
  unitApi,
} from '../unitApi';
import { UnitFilters } from '../../unitConstants';
import {
  TEST_COORDINATES,
  TEST_SERVICES,
  createApiTestStore,
  createMockResponse,
  createTranslatableString,
  createMockUnit,
  createBasicMockUnits,
} from '../../../../tests/testUtils';

// Mock fetch for testing API calls
const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

// Mock dependencies
vi.mock('../../service/serviceHelpers', () => ({
  getOnSeasonServices: vi.fn(() => [102, 103, 105]),
}));

// Test helper functions
const createErrorResponse = (status: number, statusText: string, error: string) =>
  new Response(JSON.stringify({ error }), {
    status,
    statusText,
    headers: { 'Content-Type': 'application/json' },
  });

const expectApiCall = (mockFetch: any, expectedUrl: string, method = 'GET') => {
  expect(mockFetch).toHaveBeenCalledTimes(1);
  const [request] = mockFetch.mock.calls[0];
  expect(request.url).toContain(expectedUrl);
  expect(request.method).toBe(method);
  return request;
};

const expectUnitApiParams = (request: any) => {
  expect(request.url).toContain('only=id%2Cname%2Clocation%2Cstreet_address%2Caddress_zip%2Cextensions%2Cservices%2Cmunicipality%2Cphone%2Cwww%2Cdescription%2Cpicture_url%2Cextra');
  expect(request.url).toContain('include=observations%2Cconnections');
  expect(request.url).toContain('geometry=true');
  expect(request.url).toContain('page_size=100');
};

describe('unitApi', () => {
  const mockUnits = createBasicMockUnits();

  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('fetchAllPaginatedResults', () => {
    it('should follow the next links one by one when the page count is unknown', async () => {
      const firstPageUnits = [
        createMockUnit(1, { services: [TEST_SERVICES.SKIING] }),
      ];
      const secondPageUnits = [
        createMockUnit(2, { services: [TEST_SERVICES.SWIMMING] }),
      ];
      const baseQuery = vi
        .fn()
        .mockResolvedValueOnce({
          data: {
            results: firstPageUnits,
            next: 'https://api.hel.fi/servicemap/v2/unit/?page=2',
          },
        })
        .mockResolvedValueOnce({
          data: {
            results: secondPageUnits,
            next: null,
          },
        });

      const result = await fetchAllPaginatedResults(baseQuery, 'unit/', {
        service: '191,730',
        page_size: 100,
        geometry: true,
      });

      expect(baseQuery).toHaveBeenCalledTimes(2);
      expect(baseQuery).toHaveBeenNthCalledWith(1, {
        url: 'unit/',
        params: {
          service: '191,730',
          page_size: 100,
          geometry: true,
        },
      });
      expect(baseQuery).toHaveBeenNthCalledWith(
        2,
        'https://api.hel.fi/servicemap/v2/unit/?page=2',
      );
      expect(result.error).toBeUndefined();
      expect(result.data?.result).toEqual(['1', '2']);
      expect(result.data?.entities.unit?.['1']).toMatchObject({ id: 1 });
      expect(result.data?.entities.unit?.['2']).toMatchObject({ id: 2 });
    });

    it('should return the first error and stop paging', async () => {
      const error = { status: 500, data: 'Server error' };
      const baseQuery = vi.fn().mockResolvedValueOnce({ error });

      const result = await fetchAllPaginatedResults(baseQuery, 'unit/', {
        service: '191,730',
        page_size: 100,
      });

      expect(baseQuery).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ error });
    });

    it('should handle a single page response', async () => {
      const baseQuery = vi.fn().mockResolvedValueOnce({
        data: {
          results: [createMockUnit(10, { services: [TEST_SERVICES.ICE_SKATING] })],
          next: null,
        },
      });

      const result = await fetchAllPaginatedResults(baseQuery, 'unit/', {
        service: '365',
        page_size: 100,
      });

      expect(baseQuery).toHaveBeenCalledTimes(1);
      expect(result.data?.result).toEqual(['10']);
      expect(result.data?.entities.unit?.['10']).toMatchObject({ id: 10 });
    });

    describe('with a known number of pages', () => {
      type PagedQueryOptions = {
        pageSize: number;
        total: number;
        // Pages answer in reverse order when set, to prove the order is kept
        slowEarlyPages?: boolean;
        failOnPage?: number;
      };

      const createPagedQuery = ({ pageSize, total, slowEarlyPages, failOnPage }: PagedQueryOptions) => {
        let inFlight = 0;
        const tracker = { maxInFlight: 0 };
        const baseQuery = vi.fn(async ({ params }: { params: Record<string, number> }) => {
          const page = params.page ?? 1;
          inFlight += 1;
          tracker.maxInFlight = Math.max(tracker.maxInFlight, inFlight);
          await new Promise((resolve) => setTimeout(resolve, slowEarlyPages ? (10 - page) * 2 : 1));
          inFlight -= 1;

          if (page === failOnPage) {
            return { error: { status: 500, data: `page ${page} failed` } };
          }

          const firstId = (page - 1) * pageSize + 1;
          const lastId = Math.min(page * pageSize, total);
          const results = Array.from({ length: lastId - firstId + 1 }, (_, index) =>
            createMockUnit(firstId + index),
          );

          return {
            data: {
              count: total,
              results,
              next: lastId < total ? `unit/?page=${page + 1}` : null,
            },
          };
        });

        return { baseQuery, tracker };
      };

      const params = { service: '191', page_size: 100 };

      it('requests the other pages in parallel by page number and keeps their order', async () => {
        const { baseQuery } = createPagedQuery({ pageSize: 2, total: 7, slowEarlyPages: true });

        const result = await fetchAllPaginatedResults(baseQuery, 'unit/', params);

        expect(result.data?.result).toEqual(['1', '2', '3', '4', '5', '6', '7']);
        expect(baseQuery).toHaveBeenCalledTimes(4);
        expect(baseQuery).toHaveBeenCalledWith({ url: 'unit/', params: { ...params, page: 3 } });
        expect(baseQuery.mock.calls.every(([request]) => typeof request === 'object')).toBe(true);
      });

      it('uses the real page size of the first page, not the requested one', async () => {
        const { baseQuery } = createPagedQuery({ pageSize: 3, total: 10 });

        const result = await fetchAllPaginatedResults(baseQuery, 'unit/', { ...params, page_size: 1000 });

        expect(baseQuery).toHaveBeenCalledTimes(4);
        expect(result.data?.result).toHaveLength(10);
      });

      it('limits how many pages are requested at once', async () => {
        const { baseQuery, tracker } = createPagedQuery({ pageSize: 1, total: 12 });

        const result = await fetchAllPaginatedResults(baseQuery, 'unit/', params);

        expect(result.data?.result).toHaveLength(12);
        expect(tracker.maxInFlight).toBeLessThanOrEqual(4);
        expect(tracker.maxInFlight).toBeGreaterThan(1);
      });

      it('returns the error of a failing page and stops requesting more pages', async () => {
        const { baseQuery } = createPagedQuery({ pageSize: 1, total: 30, failOnPage: 2 });

        const result = await fetchAllPaginatedResults(baseQuery, 'unit/', params);

        expect(result).toEqual({ error: { status: 500, data: 'page 2 failed' } });
        expect(baseQuery.mock.calls.length).toBeLessThan(30);
      });

      it('returns the error of the first page without requesting more', async () => {
        const { baseQuery } = createPagedQuery({ pageSize: 2, total: 7, failOnPage: 1 });

        const result = await fetchAllPaginatedResults(baseQuery, 'unit/', params);

        expect(result.error).toBeDefined();
        expect(baseQuery).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('API endpoints', () => {
    describe('getUnits', () => {
      it('should make correct API request and normalize response', async () => {
        const mockResponse = { results: mockUnits };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        const result = await store.dispatch(unitApi.endpoints.getUnits.initiate());

        // Verify the query was successful and data was normalized
        expect(result.data?.entities.unit).toBeDefined();
        expect(result.data?.result).toEqual(['1', '2']);

        // Verify the fetch was called with correct parameters
        expect(mockFetch).toHaveBeenCalledTimes(1);
        const [request] = mockFetch.mock.calls[0];
        
        expect(request.url).toContain('unit/');
        expect(request.url).toContain('service='); // Just check service param exists, values may vary
        expect(request.url).toContain('page_size=100');
        expect(request.url).toContain('geometry=true');
        expect(request.method).toBe('GET');
      });

      it('should handle custom params', async () => {
        const mockResponse = { results: mockUnits };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        const customParams = { municipality: 'Helsinki', page_size: 500 } as any;
        await store.dispatch(unitApi.endpoints.getUnits.initiate(customParams));

        const [request] = mockFetch.mock.calls[0];
        expect(request.url).toContain('municipality=Helsinki');
        expect(request.url).toContain('page_size=500'); // Custom param should override default
      });

      it('should send selected divisions as an API filter', async () => {
        const mockResponse = { results: mockUnits };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        await store.dispatch(unitApi.endpoints.getUnits.initiate({
          division: 'ocd-division/country:fi/kunta:helsinki,ocd-division/country:fi/kunta:espoo',
        }));

        const [request] = mockFetch.mock.calls[0];
        expect(new URL(request.url).searchParams.get('division')).toBe(
          'ocd-division/country:fi/kunta:helsinki,ocd-division/country:fi/kunta:espoo',
        );
      });

      it('should use provided services when services array has length > 0', async () => {
        const mockResponse = { results: mockUnits };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        const customServices = [191, 730]; // SKI_TRACK and SWIMMING_PLACE
        await store.dispatch(unitApi.endpoints.getUnits.initiate({ services: customServices }));

        const [request] = mockFetch.mock.calls[0];
        expect(request.url).toContain('service=191%2C730'); // URL encoded comma
      });

      it('should use getOnSeasonServices when services is empty array', async () => {
        const mockResponse = { results: mockUnits };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        await store.dispatch(unitApi.endpoints.getUnits.initiate({ services: [] }));

        const [request] = mockFetch.mock.calls[0];
        // Should use on-season services since empty array was provided
        expect(request.url).toContain('service=');
        expect(request.url).not.toContain('service=%2C'); // Should not be just commas
      });

      it('should use getOnSeasonServices when services is undefined', async () => {
        const mockResponse = { results: mockUnits };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        await store.dispatch(unitApi.endpoints.getUnits.initiate({ services: undefined }));

        const [request] = mockFetch.mock.calls[0];
        // Should use on-season services since undefined was provided
        expect(request.url).toContain('service=');
        expect(request.url).not.toContain('service=%2C'); // Should not be just commas
      });

      it('should handle empty results', async () => {
        const mockResponse = { results: [] };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        const result = await store.dispatch(unitApi.endpoints.getUnits.initiate());

        // Empty results should still normalize to proper structure
        expect(result.data?.result).toEqual([]);
        // The entities structure depends on how normalizr handles empty arrays
        expect(result.data).toBeDefined();
      });

      it('should handle API error response', async () => {
        const response = new Response(JSON.stringify({ error: 'Units not found' }), {
          status: 404,
          statusText: 'Not Found',
          headers: { 'Content-Type': 'application/json' },
        });
        
        mockFetch.mockResolvedValueOnce(response);

        const store = createApiTestStore();
        const result = await store.dispatch(unitApi.endpoints.getUnits.initiate()) as any;

        expect(result.error).toBeDefined();
        expect(result.error?.status).toBe(404);
      });
    });

    describe('getAllSeasonalUnits', () => {
      it('should fetch all on-season units', async () => {
        const mockSeasonalUnits = [
          createMockUnit(501, { services: [TEST_SERVICES.SKIING] }),
          createMockUnit(502, { 
            location: { coordinates: TEST_COORDINATES.ESPOO },
            services: [TEST_SERVICES.SWIMMING]
          }),
        ];

        const mockResponse = { results: mockSeasonalUnits };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        const result = await store.dispatch(unitApi.endpoints.getAllSeasonalUnits.initiate());

        // Verify the query was successful
        expect(result.data?.entities.unit).toBeDefined();
        expect(result.data?.result).toEqual(['501', '502']);

        // Verify the fetch was called with correct parameters
        expect(mockFetch).toHaveBeenCalledTimes(1);
        const [request] = mockFetch.mock.calls[0];
        expect(request.url).toContain('unit/');
        expect(request.url).toContain('service='); // Should include on-season services
        expect(request.method).toBe('GET');
      });
    });

    describe('getUnitById', () => {
      it('should make correct API request for single unit', async () => {
        const unitId = '123';
        const mockUnit = createMockUnit(123, { 
          name: createTranslatableString('Test Unit'),
          services: [191] // SKI_TRACK
        });
        
        mockFetch.mockResolvedValueOnce(createMockResponse(mockUnit));

        const store = createApiTestStore();
        const result = await store.dispatch(unitApi.endpoints.getUnitById.initiate(unitId));

        expect(result.data).toEqual(mockUnit);
        const request = expectApiCall(mockFetch, `unit/${unitId}/`);
        expectUnitApiParams(request);
        expect(request.url).toContain('geometry_3d=true');
      });

      it('should handle API error response for single unit', async () => {
        const unitId = '999';
        mockFetch.mockResolvedValueOnce(createErrorResponse(404, 'Not Found', 'Unit not found'));

        const store = createApiTestStore();
        const result = await store.dispatch(unitApi.endpoints.getUnitById.initiate(unitId)) as any;

        expect(result.error).toBeDefined();
        expect(result.error?.status).toBe(404);
      });

      it('should cache unit data for 5 minutes', async () => {
        const unitId = '456';
        const mockUnit = createMockUnit(456);
        
        mockFetch.mockResolvedValueOnce(createMockResponse(mockUnit));
        const store = createApiTestStore();
        
        // First and second calls should use cache
        const result1 = await store.dispatch(unitApi.endpoints.getUnitById.initiate(unitId));
        const result2 = await store.dispatch(unitApi.endpoints.getUnitById.initiate(unitId));
        
        expect(result1.data).toEqual(mockUnit);
        expect(result2.data).toEqual(mockUnit);
        expect(mockFetch).toHaveBeenCalledTimes(1); // Only one API call due to caching
      });
    });
  });

  describe('getSportUnitsQueryArgs', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns the on-season services of the sport and the supporting services, sorted', () => {
      vi.setSystemTime(new Date('2024-01-15T12:00:00Z'));

      const args = getSportUnitsQueryArgs(UnitFilters.SKIING);

      expect(args?.services).toEqual([...(args?.services ?? [])].sort((a, b) => a - b));
      expect(args?.services).toEqual(expect.arrayContaining([191, 318, 586]));
      expect(args?.services).not.toContain(TEST_SERVICES.SWIMMING);
    });

    it('leaves out the services of a sport that is out of season', () => {
      vi.setSystemTime(new Date('2024-07-15T12:00:00Z'));

      const args = getSportUnitsQueryArgs(UnitFilters.SKIING);

      expect(args?.services).not.toContain(191);
      expect(args?.services).not.toContain(318);
    });
  });
});
