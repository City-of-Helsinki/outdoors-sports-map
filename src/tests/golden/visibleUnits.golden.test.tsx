/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Golden master for the unit data flow.
 *
 * Drives the real store, queries, hooks and selectors with a fake API and
 * records which units the result list shows (and in what order) for every
 * sport / status / sub-filter / search combination. It deliberately uses only
 * the public entry points (`useFetchInitialData`, `useUnitSearchResults`), so
 * it keeps working when the state shape behind them is refactored. A refactor
 * is behaviour preserving when these snapshots stay unchanged.
 */
import { act, render, waitFor } from "@testing-library/react";
import { createMemoryHistory, MemoryHistory } from "history";
import { Provider } from "react-redux";
import { Router } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FakeApiOptions, FakeUnit, createFakeUnits, installFakeApi, SUMMER_NOW, WINTER_NOW } from "./fakeApi";
import useFetchInitialData from "../../domain/home/useFetchInitialData";
import "../../domain/i18n/i18n";
import createStore from "../../domain/store/createStore";
import useUnitSearchResults from "../../domain/unit/browser/resultList/useUnitSearchResults";
import { SortKeys } from "../../domain/unit/unitConstants";
import { getUnitQuality } from "../../domain/unit/unitHelpers";

type Snapshot = {
  total: number | null;
  alphabetical: string | null;
  byCondition: string | null;
};

const MAX_UNITS = 10000;

let latest: Snapshot;

function Probe() {
  useFetchInitialData();
  const alphabetical = useUnitSearchResults({ sortKey: SortKeys.ALPHABETICAL, maxUnitCount: MAX_UNITS });
  const byCondition = useUnitSearchResults({ sortKey: SortKeys.CONDITION, maxUnitCount: MAX_UNITS });

  latest = {
    total: alphabetical.results ? alphabetical.totalUnits : null,
    alphabetical: alphabetical.results ? alphabetical.results.map((unit) => unit.id).join(",") : null,
    byCondition: byCondition.results
      ? byCondition.results.map((unit) => `${unit.id}:${getUnitQuality(unit)}`).join(",")
      : null,
  };

  return null;
}

const queryStatuses = (store: any) =>
  Object.values<any>(store.getState().api.queries).map((query) => query.status);

// Waits until the expected number of queries exists and none is still running
const waitUntilSettled = async (store: any, expectedQueryCount: number) => {
  await waitFor(
    () => {
      const statuses = queryStatuses(store);
      expect(statuses.length).toBeGreaterThanOrEqual(expectedQueryCount);
      expect(statuses.every((status) => status !== "pending")).toBe(true);
    },
    { timeout: 5000 },
  );
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
};

type Scenario = {
  // One entry per visited URL; the snapshot is taken after the last one
  urls: string[];
  now?: Date;
  api?: FakeApiOptions;
};

// Search requests add one more query; each visited URL may add a unit query
const runScenario = async ({ urls, now = WINTER_NOW, api }: Scenario) => {
  vi.setSystemTime(now);
  const units: FakeUnit[] = createFakeUnits(now);
  installFakeApi(units, api);

  const { store } = createStore();
  const history: MemoryHistory = createMemoryHistory({ initialEntries: [urls[0]] });

  render(
    <Provider store={store as any}>
      <Router history={history}>
        <Probe />
      </Router>
    </Provider>,
  );
  await waitUntilSettled(store, urls[0].includes("q=") ? 4 : 3);

  for (const url of urls.slice(1)) {
    const queryCountBefore = queryStatuses(store).length;
    act(() => history.push(url));
    await waitUntilSettled(store, queryCountBefore + 1);
  }

  return latest;
};

describe("unit data flow golden master", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("winter", () => {
    const sports = ["ski", "iceskate", "iceswim", "sledding", "hike"];
    const statuses = ["status_all", "status_ok"];

    describe.each(sports)("sport %s", (sport) => {
      it.each(statuses)("status %s", async (status) => {
        const result = await runScenario({ urls: [`/fi/?sport=${sport}&status=${status}`] });
        expect(result).toMatchSnapshot();
      });
    });

    describe.each([
      ["ski", ["freestyle", "traditional", "dog_skijoring_track", "freestyle,traditional"]],
      ["hike", ["leanto", "cooking", "camping", "skilodge", "infopoint", "leanto,cooking"]],
    ])("sport %s sub-filters", (sport, specifications) => {
      it.each(specifications)("sportSpecification %s", async (specification) => {
        const result = await runScenario({
          urls: [`/fi/?sport=${sport}&status=status_all&sportSpecification=${specification}`],
        });
        expect(result).toMatchSnapshot();
      });

      it("sportSpecification with status_ok", async () => {
        const result = await runScenario({
          urls: [`/fi/?sport=${sport}&status=status_ok&sportSpecification=${specifications[0]}`],
        });
        expect(result).toMatchSnapshot();
      });
    });

    describe("search", () => {
      it.each([
        ["Hiihtolatu", "ski"],
        ["Hiihtolatu", "iceskate"],
        ["Luistelu", "iceskate"],
        ["Pulkka", "sledding"],
        ["00", "ski"],
        ["EiLöydy", "ski"],
      ])("q=%s with sport %s", async (q, sport) => {
        const result = await runScenario({
          urls: [`/fi/search?q=${encodeURIComponent(q)}&sport=${sport}&status=status_all`],
        });
        expect(result).toMatchSnapshot();
      });
    });

    describe("changing the sport in the same session", () => {
      it.each([
        [["/fi/?sport=ski", "/fi/?sport=iceskate"]],
        [["/fi/?sport=iceskate", "/fi/?sport=ski", "/fi/?sport=hike&sportSpecification=cooking"]],
        [["/fi/?sport=ski&status=status_ok", "/fi/?sport=sledding&status=status_ok"]],
      ])("%j", async (urls) => {
        const result = await runScenario({ urls });
        expect(result).toMatchSnapshot();
      });
    });

    describe("partial API failures", () => {
      it.each([
        ["all on-season units fail", { failSeasonalUnits: true }],
        ["sport units fail", { failSportUnits: true }],
        ["services fail", { failServices: true }],
        ["small pages", { pageSize: 7 }],
      ])("%s", async (_name, api) => {
        const result = await runScenario({ urls: ["/fi/?sport=ski"], api });
        expect(result).toMatchSnapshot();
      });
    });
  });

  describe("summer", () => {
    it.each(["swim", "hike", "iceswim"])("sport %s", async (sport) => {
      const result = await runScenario({ urls: [`/fi/?sport=${sport}`], now: SUMMER_NOW });
      expect(result).toMatchSnapshot();
    });

    it.each(["leanto", "camping", "cooking"])("hike sub-filter %s", async (specification) => {
      const result = await runScenario({
        urls: [`/fi/?sport=hike&sportSpecification=${specification}`],
        now: SUMMER_NOW,
      });
      expect(result).toMatchSnapshot();
    });

    it("search", async () => {
      const result = await runScenario({
        urls: ["/fi/search?q=Uimaranta&sport=swim"],
        now: SUMMER_NOW,
      });
      expect(result).toMatchSnapshot();
    });
  });
});
