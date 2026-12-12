import { beforeEach, describe, expect, it, vi } from 'vitest';

import { selectIsLoading } from '../appSelectors';
import type { AppState } from '../../types';

vi.mock('../../../service/state/serviceSlice', () => ({
  selectIsFetchingService: vi.fn(),
  selectServicesState: vi.fn(),
}));

vi.mock('../../../unit/state/unitSelectors', () => ({
  selectHasUnits: vi.fn(),
  selectIsFetchingSportUnits: vi.fn(),
}));

import { selectIsFetchingService, selectServicesState } from '../../../service/state/serviceSlice';
import { selectHasUnits, selectIsFetchingSportUnits } from '../../../unit/state/unitSelectors';

const state = {} as AppState;
const sport = 'ski';

const givenState = ({
  unitsFetching,
  hasUnits,
  servicesFetching,
  hasServices,
}: {
  unitsFetching: boolean;
  hasUnits: boolean;
  servicesFetching: boolean;
  hasServices: boolean;
}) => {
  vi.mocked(selectIsFetchingSportUnits).mockReturnValue(unitsFetching);
  vi.mocked(selectHasUnits).mockReturnValue(hasUnits);
  vi.mocked(selectIsFetchingService).mockReturnValue(servicesFetching);
  vi.mocked(selectServicesState).mockReturnValue({
    byId: {},
    all: hasServices ? ['service1'] : [],
  });
};

describe('selectIsLoading', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('is true when units are fetching and no units are available', () => {
    givenState({ unitsFetching: true, hasUnits: false, servicesFetching: false, hasServices: true });

    expect(selectIsLoading(state, sport)).toBe(true);
  });

  it('is true when services are fetching and no services are available', () => {
    givenState({ unitsFetching: false, hasUnits: true, servicesFetching: true, hasServices: false });

    expect(selectIsLoading(state, sport)).toBe(true);
  });

  it('is false when units are fetching but units are already available', () => {
    givenState({ unitsFetching: true, hasUnits: true, servicesFetching: false, hasServices: false });

    expect(selectIsLoading(state, sport)).toBe(false);
  });

  it('is false when services are fetching but services are already available', () => {
    givenState({ unitsFetching: false, hasUnits: false, servicesFetching: true, hasServices: true });

    expect(selectIsLoading(state, sport)).toBe(false);
  });

  it('is false when nothing is fetching', () => {
    givenState({ unitsFetching: false, hasUnits: false, servicesFetching: false, hasServices: false });

    expect(selectIsLoading(state, sport)).toBe(false);
  });

  it('asks for the units of the given sport', () => {
    givenState({ unitsFetching: true, hasUnits: false, servicesFetching: false, hasServices: false });

    selectIsLoading(state, sport);

    expect(selectIsFetchingSportUnits).toHaveBeenCalledWith(state, sport);
    expect(selectHasUnits).toHaveBeenCalledWith(state, sport);
  });
});
