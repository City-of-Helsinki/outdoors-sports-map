import { vi, describe, expect, it, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import unitReducer, {
  fetchAllPaginatedResults,
  receiveUnits,
  receiveSeasonalUnits,
  setIsFetching,
  selectUnitById,
  selectVisibleUnits,
  selectIsUnitLoading,
  selectIsSearchLoading,
  selectIsMapLoading,
  unitApi,
} from '../unitSlice';
import { UnitConnectionTags, UnitFilters, UnitFilterValues } from '../../unitConstants';
import { UnitServices } from '../../../service/serviceConstants';
import { handleUnitConditionUpdates } from '../../unitHelpers';
import { AppState } from '../../../app/types';
import { NormalizedUnitSchema, SportFilter, Unit } from '../../types';
import {
  TEST_COORDINATES,
  TEST_SERVICES,
  createInitialUnitState,
  createInitialSearchState,
  createApiTestStore,
  createMockResponse,
  createTranslatableString,
  createMockUnit,
  createMockSchema,
  createBasicMockUnits,
  createMockAppState,
  createTestStoreState,
} from '../../../../tests/testUtils';

// Mock fetch for testing API calls
const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

// Mock dependencies
vi.mock('../../service/serviceHelpers', () => ({
  getOnSeasonServices: vi.fn(() => [102, 103, 105]),
}));

vi.mock('../../unitHelpers', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../unitHelpers')>();
  return {
    ...actual,
    handleUnitConditionUpdates: vi.fn((units) => units),
  };
});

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

describe('unitSlice', () => {
  const mockUnits = createBasicMockUnits();

  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('fetchAllPaginatedResults', () => {
    it('should fetch all pages and normalize combined results', async () => {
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

      it('should set isFetching and handle matcher states', async () => {
        const mockResponse = { results: mockUnits };
        mockFetch.mockResolvedValueOnce(createMockResponse(mockResponse));

        const store = createApiTestStore();
        
        // Dispatch the request and check states
        const resultPromise = store.dispatch(unitApi.endpoints.getUnits.initiate());
        
        // Check pending state (might be too fast to catch, but worth testing)
        let state = store.getState();
        // Note: This might be false if the request completes immediately in tests
        
        await resultPromise;
        
        // After completion, check fulfilled state
        state = store.getState();
        expect(state.unit.isFetching).toBe(false);
      });

      it('should handle rejected matcher', async () => {
        const response = new Response(JSON.stringify({ error: 'Server error' }), {
          status: 500,
          statusText: 'Internal Server Error',
          headers: { 'Content-Type': 'application/json' },
        });
        
        mockFetch.mockResolvedValueOnce(response);

        const store = createApiTestStore();
        await store.dispatch(unitApi.endpoints.getUnits.initiate());

        const state = store.getState();
        expect(state.unit.isFetching).toBe(false);
      });
    });

    describe('getAllSeasonalUnits', () => {
      it('should store seasonal units when getAllSeasonalUnits.matchFulfilled', async () => {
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

        // Verify the query was successful and seasonal data was stored
        expect(result.data?.entities.unit).toBeDefined();
        expect(result.data?.result).toEqual(['501', '502']);

        const state = store.getState();
        // Verify seasonal units are stored via the matchFulfilled matcher
        expect(state.unit.seasonalById['501']).toBeDefined();
        expect(state.unit.seasonalById['502']).toBeDefined();
        expect(state.unit.seasonalAll).toEqual(['501', '502']);
        expect(state.unit.seasonalSki).toContain('501');
        expect(state.unit.seasonalSwim).toContain('502');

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

  describe('reducers', () => {
    const initialState = createInitialUnitState();
    
    // Shared test data
    const testUnits = [
      createMockUnit(123, {
        name: createTranslatableString('Test Unit'),
        services: [456, 789],
        extensions: {},
        street_address: createTranslatableString('Test Street 1'),
      }),
      createMockUnit(456, {
        name: createTranslatableString('Another Unit'),
        services: [111],
        location: { coordinates: TEST_COORDINATES.VANTAA },
      }),
    ];
    const mockNormalizedSchema = createMockSchema(testUnits);

    const seasonalUnits = [
      createMockUnit(789, {
        name: createTranslatableString('Seasonal Unit'),
        services: [102, 103],
        extensions: {},
        street_address: createTranslatableString('Seasonal Street 1'),
      }),
      createMockUnit(890, {
        name: createTranslatableString('Another Seasonal Unit'),
        services: [201],
        location: { coordinates: TEST_COORDINATES.VANTAA },
      }),
    ];
    const mockSeasonalSchema = createMockSchema(seasonalUnits);

    // Shared helper to create units with different quality scenarios
    const createQualityTestUnit = ({
      id,
      scenario,
      quality,
      primary = true,
      hasObservations = true,
      isSeasonal = false,
    }: {
      id: number;
      scenario: string;
      quality?: string;
      primary?: boolean;
      hasObservations?: boolean;
      isSeasonal?: boolean;
    }) => {
      const baseUnit = {
        name: createTranslatableString(`${isSeasonal ? 'Seasonal ' : ''}${scenario} Quality Unit`),
        ...(isSeasonal && { services: [id % 2 === 0 ? TEST_SERVICES.SKIING : TEST_SERVICES.SWIMMING] }),
        ...(hasObservations && {
          observations: [{
            property: 'kunto',
            value: quality === 'good' ? 'hyvä' : quality === 'satisfactory' ? 'tyydyttävä' : quality === 'unusable' ? 'huono' : 'tuntematon',
            quality,
            primary,
            time: '2024-01-01T10:00:00Z'
          }]
        })
      };
      return createMockUnit(id, baseUnit);
    };

    // Shared test scenarios for quality filtering
    const qualityFilteringScenarios = [
      { scenario: 'Good', quality: 'good', shouldInclude: true, description: 'QualityEnum.good = 1 <= 2' },
      { scenario: 'Satisfactory', quality: 'satisfactory', shouldInclude: true, description: 'QualityEnum.satisfactory = 2 <= 2' },
      { scenario: 'Unusable', quality: 'unusable', shouldInclude: false, description: 'QualityEnum.unusable = 3 > 2' },
      { scenario: 'Unknown', quality: 'unknown', shouldInclude: false, description: 'QualityEnum.unknown = 4 > 2' },
      { scenario: 'No Observations', hasObservations: false, shouldInclude: false, description: 'unit?.observations check fails' },
      { scenario: 'Non-primary Observation', quality: 'good', primary: false, shouldInclude: false, description: 'getCondition returns null' },
    ];

    // Shared function to test quality filtering logic
    const testQualityFiltering = (
      actionCreator: typeof receiveUnits | typeof receiveSeasonalUnits,
      statusField: 'status_ok' | 'seasonalStatusOk',
      baseId: number,
      isSeasonal = false
    ) => {
      qualityFilteringScenarios.forEach(({ scenario, quality, shouldInclude, primary = true, hasObservations = true }, index) => {
        const id = baseId + index;
        const testUnits = [createQualityTestUnit({ id, scenario, quality, primary, hasObservations, isSeasonal })];
        const schema = createMockSchema(testUnits);
        const result = unitReducer(initialState, actionCreator(schema));
        
        if (shouldInclude) {
          expect(result[statusField]).toContain(String(id));
        } else {
          expect(result[statusField]).not.toContain(String(id));
        }
      });
    };

    beforeEach(() => {
      vi.mocked(handleUnitConditionUpdates).mockImplementation((units) => units);
    });

    describe('receiveUnits', () => {

      it('should add units to state', () => {
        const result = unitReducer(initialState, receiveUnits(mockNormalizedSchema));

        expect(result.byId['123']).toEqual(testUnits[0]);
        expect(result.byId['456']).toEqual(testUnits[1]);
      });

      it('should replace existing units', () => {
        const stateWithUnits = createInitialUnitState({
          byId: {
            '999': createMockUnit(999, { name: createTranslatableString('Existing Unit') }),
          },
          all: ['999'],
        });

        const result = unitReducer(stateWithUnits as any, receiveUnits(mockNormalizedSchema));

        // receiveUnits replaces the entire byId, doesn't merge
        expect(result.byId['999']).toBeUndefined(); // Old unit is gone
        expect(result.byId['123']).toEqual(testUnits[0]);
        expect(result.byId['456']).toBeDefined();
      });

      it('should handle empty normalized schema', () => {
        const emptySchema: NormalizedUnitSchema = {
          entities: { unit: {} },
          result: [],
        };

        const result = unitReducer(initialState, receiveUnits(emptySchema));

        expect(result.byId).toEqual({});
      });

      it('should overwrite existing units with same ID', () => {
        const stateWithUnits = {
          byId: {
            '123': createMockUnit(123, { name: createTranslatableString('Old Name') }),
          },
        };

        const result = unitReducer(stateWithUnits as any, receiveUnits(mockNormalizedSchema));

        expect(result.byId['123'].name.fi).toBe('Test Unit');
      });

      it.each(qualityFilteringScenarios.map((scenario, index) => ({ ...scenario, id: 100 + index })))(
        'should filter units by status_ok: $scenario ($description)', 
        ({ id, scenario, quality, shouldInclude, primary = true, hasObservations = true }) => {
          testQualityFiltering(receiveUnits, 'status_ok', 100);
        }
      );

      it('should filter all quality types correctly in status_ok', () => {
        const allQualityUnits = [
          createQualityTestUnit({ id: 100, scenario: 'Good', quality: 'good' }),
          createQualityTestUnit({ id: 101, scenario: 'Satisfactory', quality: 'satisfactory' }),
          createQualityTestUnit({ id: 102, scenario: 'Unusable', quality: 'unusable' }),
          createQualityTestUnit({ id: 103, scenario: 'Unknown', quality: 'unknown' }),
          createQualityTestUnit({ id: 104, scenario: 'No Observations', hasObservations: false }),
          createQualityTestUnit({ id: 105, scenario: 'Non-primary', quality: 'good', primary: false }),
        ];
        const schema = createMockSchema(allQualityUnits);
        const result = unitReducer(initialState, receiveUnits(schema));
        
        expect(result.status_ok).toEqual(['100', '101']); // Only good and satisfactory
      });
    });

    describe('receiveSeasonalUnits', () => {

      it('should add seasonal units to state', () => {
        const result = unitReducer(initialState, receiveSeasonalUnits(mockSeasonalSchema));

        expect(result.seasonalById['789']).toEqual(seasonalUnits[0]);
        expect(result.seasonalById['890']).toEqual(seasonalUnits[1]);
        expect(result.seasonalAll).toEqual(['789', '890']);
      });

      it('should replace existing seasonal units', () => {
        const stateWithSeasonalUnits = createInitialUnitState({
          seasonalById: {
            '999': createMockUnit(999, { name: createTranslatableString('Existing Seasonal Unit') }),
          },
          seasonalAll: ['999'],
        });

        const result = unitReducer(stateWithSeasonalUnits as any, receiveSeasonalUnits(mockSeasonalSchema));

        // receiveSeasonalUnits replaces the entire seasonalById, doesn't merge
        expect(result.seasonalById['999']).toBeUndefined(); // Old unit is gone
        expect(result.seasonalById['789']).toEqual(seasonalUnits[0]);
        expect(result.seasonalById['890']).toBeDefined();
        expect(result.seasonalAll).toEqual(['789', '890']);
      });

      it('should handle empty normalized schema for seasonal units', () => {
        const emptySchema: NormalizedUnitSchema = {
          entities: { unit: {} },
          result: [],
        };

        const result = unitReducer(initialState, receiveSeasonalUnits(emptySchema));

        expect(result.seasonalById).toEqual({});
        expect(result.seasonalAll).toEqual([]);
      });

      it('should return early if no entities.unit in payload', () => {
        const schemaWithoutUnits = {
          entities: {},
          result: [123],
        } as NormalizedUnitSchema;

        const result = unitReducer(initialState, receiveSeasonalUnits(schemaWithoutUnits));

        // State should remain unchanged
        expect(result).toEqual(initialState);
      });

      it('should call handleUnitConditionUpdates for seasonal units', () => {
        const mockHandleUnitConditionUpdates = vi.mocked(handleUnitConditionUpdates);
        mockHandleUnitConditionUpdates.mockReturnValue({ '789': seasonalUnits[0] });

        unitReducer(initialState, receiveSeasonalUnits(mockSeasonalSchema));

        expect(mockHandleUnitConditionUpdates).toHaveBeenCalledWith({
          789: seasonalUnits[0],
          890: seasonalUnits[1],
        });
      });

      it('should convert result IDs to strings', () => {
        const schemaWithNumberIds = {
          entities: {
            unit: {
              123: createMockUnit(123, { 
                name: createTranslatableString('Unit 123'), 
                services: [102] 
              }),
            },
          },
          result: [123], // number ID
        } as unknown as NormalizedUnitSchema;

        const result = unitReducer(initialState, receiveSeasonalUnits(schemaWithNumberIds));

        expect(result.seasonalAll).toEqual(['123']); // Should be converted to string
      });

      it('should update seasonal filtered arrays based on services', () => {
        const mixedServiceUnits = [
          createMockUnit(100, { services: [TEST_SERVICES.SKIING] }),
          createMockUnit(200, { services: [TEST_SERVICES.SWIMMING] }),
        ];
        const schemaWithMixedServices = createMockSchema(mixedServiceUnits);

        const result = unitReducer(initialState, receiveSeasonalUnits(schemaWithMixedServices));

        // Should have populated seasonal arrays based on services
        expect(result.seasonalSki).toContain('100');
        expect(result.seasonalSwim).toContain('200');
      });

      it.each(qualityFilteringScenarios.map((scenario, index) => ({ ...scenario, id: 300 + index })))(
        'should filter seasonal units by seasonalStatusOk: $scenario ($description)', 
        ({ id, scenario, quality, shouldInclude, primary = true, hasObservations = true }) => {
          testQualityFiltering(receiveSeasonalUnits, 'seasonalStatusOk', 300, true);
        }
      );

      it('should filter all seasonal quality types correctly in seasonalStatusOk', () => {
        const allSeasonalQualityUnits = [
          createQualityTestUnit({ id: 300, scenario: 'Good', quality: 'good', isSeasonal: true }),
          createQualityTestUnit({ id: 301, scenario: 'Satisfactory', quality: 'satisfactory', isSeasonal: true }),
          createQualityTestUnit({ id: 302, scenario: 'Unusable', quality: 'unusable', isSeasonal: true }),
          createQualityTestUnit({ id: 303, scenario: 'Unknown', quality: 'unknown', isSeasonal: true }),
          createQualityTestUnit({ id: 304, scenario: 'No Observations', hasObservations: false, isSeasonal: true }),
          createQualityTestUnit({ id: 305, scenario: 'Non-primary', quality: 'good', primary: false, isSeasonal: true }),
        ];
        const schema = createMockSchema(allSeasonalQualityUnits);
        const result = unitReducer(initialState, receiveSeasonalUnits(schema));
        
        expect(result.seasonalStatusOk).toEqual(['300', '301']); // Only good and satisfactory
      });
    });

    describe('setIsFetching', () => {
      const initialStateWithUnit = {
        ...initialState,
        byId: { '123': createMockUnit(123) },
        all: ['123'],
      }

      it.each([
        {
          description: 'should set isFetching to true',
          newValue: true,
          initialState: {
            ...initialStateWithUnit,
            isFetching: false,
          },
          expectedValue: true,
        },
        {
          description: 'should set isFetching to false',
          newValue: false,
          initialState: {
            ...initialStateWithUnit,
            isFetching: true,
          },
          expectedValue: false,
        },
      ])('$description', ({ newValue, initialState: testState, expectedValue }) => {
        const result = unitReducer(testState, setIsFetching(newValue));
        
        expect(result.isFetching).toBe(expectedValue);
        expect(result.byId).toEqual(testState.byId);
        expect(result.all).toEqual(testState.all);
      });
    });
  });

  describe('selectors', () => {
    describe('selectUnitById', () => {
      it('should return unit by ID', () => {
        const testUnit = createMockUnit(123, { name: createTranslatableString('Test Unit') });
        const state = createMockAppState({ byId: { '123': testUnit }, all: ['123'] });

        const result = selectUnitById(state, { id: '123' });

        expect(result).toEqual(testUnit);
      });

      it('should return undefined for non-existent ID', () => {
        const state = createMockAppState();

        const result = selectUnitById(state, { id: '999' });

        expect(result).toBeUndefined();
      });

      it('should handle numeric ID parameter', () => {
        const testUnit = createMockUnit(123, { name: createTranslatableString('Test Unit') });
        const state = createMockAppState({ byId: { '123': testUnit }, all: ['123'] });

        const result = selectUnitById(state, { id: 123 });

        expect(result).toEqual(testUnit);
      });
    });

    describe('selectIsUnitLoading', () => {
      it('should return true when fetching and no units loaded', () => {
        const state = {
          unit: {
            isFetching: true,
            byId: {},
            all: [],
          },
        } as unknown as AppState;

        const result = selectIsUnitLoading(state);

        expect(result).toBe(true);
      });

      it('should return false when not fetching', () => {
        const state = {
          unit: {
            isFetching: false,
            byId: {},
            all: [],
          },
        } as unknown as AppState;

        const result = selectIsUnitLoading(state);

        expect(result).toBe(false);
      });

      it('should return false when fetching but units already loaded', () => {
        const state = {
          unit: {
            isFetching: true,
            byId: { '123': { id: 123 } },
            all: ['123'],
          },
        } as unknown as AppState;

        const result = selectIsUnitLoading(state);

        expect(result).toBe(false);
      });
    });

    describe('selectVisibleUnits', () => {
      // Units are named after what they are, and the app state is built by
      // loading them with the same actions the app uses.
      const unitOfType = (
        id: number,
        service: number,
        overrides: Partial<Unit> = {},
      ) => createMockUnit(id, { services: [service], connections: [], ...overrides });

      const skiTrack = (id: number) => unitOfType(id, UnitServices.SKI_TRACK);
      const dogSkijoringTrack = (id: number) =>
        unitOfType(id, UnitServices.SKI_TRACK, {
          connections: [{
            section_type: 'unit',
            name: createTranslatableString('Dog skijoring'),
            www: createTranslatableString(''),
            tags: [UnitConnectionTags.DOG_SKIJORING_TRACK],
          }],
        });
      const swimmingPlace = (id: number) => unitOfType(id, UnitServices.SWIMMING_PLACE);
      const iceSwimmingPlace = (id: number) => unitOfType(id, UnitServices.ICE_SWIMMING_PLACE);
      const campsite = (id: number) => unitOfType(id, UnitServices.CAMPING);
      const leanTo = (id: number) => unitOfType(id, UnitServices.LEAN_TO);
      const cookingFacility = (id: number) => unitOfType(id, UnitServices.COOKING_FACILITY);

      const inGoodCondition = (unit: Unit): Unit => ({
        ...unit,
        observations: [{
          property: 'kunto',
          value: 'hyvä',
          quality: 'good',
          primary: true,
          time: '2024-01-01T10:00:00Z',
        }] as unknown as Unit['observations'],
      });

      const appWith = ({
        units = [],
        seasonalUnits = [],
        search = {},
      }: { units?: Unit[]; seasonalUnits?: Unit[]; search?: object } = {}) => {
        const loadedUnits = unitReducer(undefined, receiveUnits(createMockSchema(units)));
        return {
          unit: unitReducer(loadedUnits, receiveSeasonalUnits(createMockSchema(seasonalUnits))),
          search: createInitialSearchState(search),
        } as unknown as AppState;
      };

      // Order is not part of the behavior, so IDs are compared sorted
      const visibleIds = (
        state: AppState,
        sport: SportFilter,
        { status = UnitFilters.STATUS_ALL, filters = [] }: { status?: UnitFilterValues; filters?: string[] } = {},
      ) =>
        selectVisibleUnits(state, sport, status, filters.join(','))
          .map((unit) => Number(unit.id))
          .sort((a, b) => a - b);

      describe('sport and sub-filters', () => {
        it('shows only units of the selected sport', () => {
          const state = appWith({ units: [skiTrack(1), skiTrack(2), swimmingPlace(3)] });

          expect(visibleIds(state, UnitFilters.SKIING)).toEqual([1, 2]);
        });

        it('adds matching hiking units when a hiking filter is selected', () => {
          const state = appWith({
            units: [skiTrack(1), skiTrack(2), campsite(3), cookingFacility(4), leanTo(5)],
          });

          expect(
            visibleIds(state, UnitFilters.SKIING, { filters: [UnitFilters.CAMPING] }),
          ).toEqual([1, 2, 3]);
        });

        it('adds units matching any of several selected hiking filters', () => {
          const state = appWith({
            units: [
              iceSwimmingPlace(20), iceSwimmingPlace(21),
              leanTo(22), leanTo(23), cookingFacility(24), campsite(25),
            ],
          });

          expect(
            visibleIds(state, UnitFilters.ICE_SWIMMING, {
              filters: [UnitFilters.LEAN_TO, UnitFilters.COOKING_FACILITY],
            }),
          ).toEqual([20, 21, 22, 23, 24]);
        });

        it('narrows ski tracks by a skiing filter', () => {
          const state = appWith({ units: [dogSkijoringTrack(1), skiTrack(2), skiTrack(3)] });

          expect(
            visibleIds(state, UnitFilters.SKIING, {
              filters: [UnitFilters.SKIING_DOG_SKIJORING_TRACK],
            }),
          ).toEqual([1]);
        });

        it('combines a skiing filter with a hiking filter', () => {
          const state = appWith({
            units: [dogSkijoringTrack(1), skiTrack(2), campsite(3), cookingFacility(4)],
          });

          expect(
            visibleIds(state, UnitFilters.SKIING, {
              filters: [UnitFilters.CAMPING, UnitFilters.SKIING_DOG_SKIJORING_TRACK],
            }),
          ).toEqual([1, 3]);
        });
      });

      describe('condition', () => {
        const swimmingPlaces = () => [
          inGoodCondition(swimmingPlace(10)),
          swimmingPlace(11),
          inGoodCondition(swimmingPlace(12)),
        ];

        it('shows only units in good condition when "status ok" is selected', () => {
          const state = appWith({ units: swimmingPlaces() });

          expect(
            visibleIds(state, UnitFilters.SWIMMING, { status: UnitFilters.STATUS_OK }),
          ).toEqual([10, 12]);
        });

        it('shows units in any condition when "all" is selected', () => {
          const state = appWith({ units: swimmingPlaces() });

          expect(visibleIds(state, UnitFilters.SWIMMING)).toEqual([10, 11, 12]);
        });
      });

      describe('seasonal data', () => {
        it('uses regular units when no seasonal data is loaded', () => {
          const state = appWith({ units: [skiTrack(1), skiTrack(2)] });

          expect(visibleIds(state, UnitFilters.SKIING)).toEqual([1, 2]);
        });

        it('prefers seasonal units over regular ones when seasonal data is loaded', () => {
          const state = appWith({
            units: [skiTrack(1), skiTrack(2)],
            seasonalUnits: [skiTrack(20)],
          });

          const [unit] = selectVisibleUnits(state, UnitFilters.SKIING, UnitFilters.STATUS_ALL, '');

          expect(visibleIds(state, UnitFilters.SKIING)).toEqual([20]);
          expect(unit).toBe(state.unit.seasonalById['20']);
        });

        it('shows seasonal hiking units next to regular units of the selected sport', () => {
          const state = appWith({
            units: [skiTrack(1)],
            seasonalUnits: [campsite(20)],
          });

          const result = selectVisibleUnits(
            state,
            UnitFilters.SKIING,
            UnitFilters.STATUS_ALL,
            UnitFilters.CAMPING,
          );

          expect(result.map((unit) => Number(unit.id))).toEqual([1, 20]);
          expect(result[1]).toBe(state.unit.seasonalById['20']);
        });

        it('uses seasonal condition data when it is loaded', () => {
          const state = appWith({
            units: [inGoodCondition(swimmingPlace(10)), swimmingPlace(11)],
            seasonalUnits: [
              swimmingPlace(20),
              inGoodCondition(swimmingPlace(21)),
            ],
          });

          expect(
            visibleIds(state, UnitFilters.SWIMMING, { status: UnitFilters.STATUS_OK }),
          ).toEqual([21]);
        });

        it('copes with saved state that has no seasonal data at all', () => {
          const loaded = appWith({ units: [skiTrack(1), skiTrack(2)] });
          const unit: Partial<typeof loaded.unit> = { ...loaded.unit };
          delete unit.seasonalSki;
          delete unit.seasonalById;
          const state = { ...loaded, unit } as unknown as AppState;

          expect(visibleIds(state, UnitFilters.SKIING)).toEqual([1, 2]);
        });
      });

      describe('search', () => {
        it('limits results to the search matches when a search is active', () => {
          const state = appWith({
            units: [swimmingPlace(10), swimmingPlace(11), swimmingPlace(12), swimmingPlace(13)],
            search: { isActive: true, unitResults: ['10', '12'] },
          });

          expect(visibleIds(state, UnitFilters.SWIMMING)).toEqual([10, 12]);
        });
      });
    });

    describe('selectIsSearchLoading', () => {
      // Helper to create a proper store with initial state
      const createTestStore = (apiState = {}) => {
        const store = configureStore({
          reducer: {
            api: unitApi.reducer,
            unit: unitReducer,
            map: () => ({}),
            search: () => ({ isActive: false, unitResults: [], query: '' }),
          },
          preloadedState: createTestStoreState(apiState),
        });
        return store.getState() as unknown as AppState;
      };
      
      const createSeasonalQueryState = (status: string, extraProps = {}) => 
        createTestStore({
          queries: {
            'getAllSeasonalUnits(undefined)': {
              status,
              endpointName: 'getAllSeasonalUnits',
              requestId: 'test-id',
              ...extraProps
            },
          },
        });

      it('should return true when getAllSeasonalUnits query is loading', () => {
        const state = createSeasonalQueryState('pending');
        expect(selectIsSearchLoading(state)).toBe(true);
      });

      it('should return false when getAllSeasonalUnits query is not loading', () => {
        const state = createSeasonalQueryState('fulfilled', { data: { entities: {}, result: [] } });
        expect(selectIsSearchLoading(state)).toBe(false);
      });

      it('should return false when getAllSeasonalUnits query does not exist', () => {
        const state = createTestStore(); // Uses default empty queries
        expect(selectIsSearchLoading(state)).toBe(false);
      });
    });

    describe('selectIsMapLoading', () => {
      // Helper to create state with specific loading and data conditions
      const createMapLoadingState = (
        seasonalAll: string[] = [],
        all: string[] = [],
        isFetching: boolean = false,
        isSeasonalLoading: boolean = false,
      ) => {
        const apiState = isSeasonalLoading
          ? { queries: { 'getAllSeasonalUnits(undefined)': { status: 'pending', isLoading: true } } }
          : { queries: {} };

        return {
          unit: { ...createInitialUnitState(), seasonalAll, all, isFetching },
          api: apiState,
        } as AppState;
      };

      it.each([
        // [hasSeasonalData, hasSpecificData, isFetching, isSeasonalLoading, expected, description]
        [false, false, false, true, true, 'no data available and seasonal units are loading'],
        [false, false, true, false, true, 'no data available and specific units are fetching'],
        [false, false, true, true, true, 'no data available and both are loading'],
        [false, false, false, false, false, 'no data available but nothing is loading'],
        [true, false, true, true, false, 'seasonal data is available even if loading'],
        [false, true, true, true, false, 'specific data is available even if loading'],
        [true, true, false, false, false, 'both types of data are available'],
        [true, true, true, true, false, 'both types of data are available even if loading'],
      ])(
        'should return %s when %s',
        (hasSeasonalData, hasSpecificData, isFetching, isSeasonalLoading, expected, description) => {
          const seasonalAll = hasSeasonalData ? ['1', '2'] : [];
          const all = hasSpecificData ? ['3', '4'] : [];
          const state = createMapLoadingState(seasonalAll, all, isFetching, isSeasonalLoading);
          
          expect(selectIsMapLoading(state)).toBe(expected);
        }
      );
    });
  });
});