/* eslint-disable @typescript-eslint/no-explicit-any */
import { vi } from "vitest";

import { UnitServices } from "../../domain/service/serviceConstants";
import { UnitConnectionTags } from "../../domain/unit/unitConstants";

// Deterministic pseudo random generator so the fixture never changes
const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Fixed "now" used by every golden test; observation ages are relative to it
export const WINTER_NOW = new Date("2024-01-15T12:00:00Z");
export const SUMMER_NOW = new Date("2024-07-15T12:00:00Z");

const DAY = 24 * 60 * 60 * 1000;
const OBSERVATION_AGES_IN_DAYS = [0, 1, 2, 3, 6, 8, 9, 11, 20, 40];
const QUALITIES = ["good", "satisfactory", "unusable", "unknown"];

type UnitSpec = {
  prefix: string;
  property: string;
  services: number[][];
};

// Each entry creates one unit per service list
const UNIT_SPECS: UnitSpec[] = [
  {
    prefix: "Hiihtolatu",
    property: "ski_trail_condition",
    services: [
      ...Array.from({ length: 14 }, () => [UnitServices.SKI_TRACK]),
      ...Array.from({ length: 6 }, () => [UnitServices.DOG_SKI_TRACK]),
    ],
  },
  {
    prefix: "Luistelukenttä",
    property: "ice_skating_condition",
    services: [
      ...Array.from({ length: 6 }, () => [UnitServices.ICE_SKATING_FIELD]),
      ...Array.from({ length: 4 }, () => [UnitServices.ICE_RINK]),
      ...Array.from({ length: 2 }, () => [UnitServices.SPEED_SKATING_TRACK]),
      ...Array.from({ length: 3 }, () => [UnitServices.ICE_SKATING_ROUTE]),
      ...Array.from({ length: 3 }, () => [UnitServices.MECHANICALLY_FROZEN_ICE]),
    ],
  },
  {
    prefix: "Uimaranta",
    property: "swimming_water_condition",
    services: [
      ...Array.from({ length: 6 }, () => [UnitServices.SWIMMING_BEACH]),
      ...Array.from({ length: 5 }, () => [UnitServices.SWIMMING_PLACE]),
      ...Array.from({ length: 3 }, () => [UnitServices.OUTDOOR_POOL]),
    ],
  },
  {
    prefix: "Avantouintipaikka",
    property: "ice_swimming_condition",
    services: Array.from({ length: 6 }, () => [UnitServices.ICE_SWIMMING_PLACE]),
  },
  {
    prefix: "Pulkkamäki",
    property: "sledding_condition",
    services: Array.from({ length: 6 }, () => [UnitServices.SLEDDING_HILL]),
  },
  {
    prefix: "Laavu",
    property: "lean_to_condition",
    services: Array.from({ length: 4 }, () => [UnitServices.LEAN_TO]),
  },
  {
    prefix: "Keittokatos",
    property: "cooking_facility_condition",
    services: Array.from({ length: 5 }, () => [UnitServices.COOKING_FACILITY]),
  },
  {
    prefix: "Leirintäalue",
    property: "camping_condition",
    services: Array.from({ length: 4 }, () => [UnitServices.CAMPING]),
  },
  {
    prefix: "Hiihtomaja",
    property: "ski_lodge_condition",
    services: Array.from({ length: 3 }, () => [UnitServices.SKI_LODGE]),
  },
  {
    prefix: "Opastuspiste",
    property: "information_point_condition",
    services: Array.from({ length: 3 }, () => [UnitServices.INFORMATION_POINT]),
  },
  {
    // Units that belong to several sports
    prefix: "Yhdistelmäkohde",
    property: "ski_trail_condition",
    services: [
      [UnitServices.SKI_TRACK, UnitServices.COOKING_FACILITY],
      [UnitServices.ICE_SKATING_FIELD, UnitServices.SKI_TRACK],
      [UnitServices.SWIMMING_PLACE, UnitServices.CAMPING],
      [UnitServices.SLEDDING_HILL, UnitServices.SKI_LODGE],
      [UnitServices.ICE_SWIMMING_PLACE, UnitServices.LEAN_TO],
    ],
  },
];

export type FakeUnit = Record<string, any> & { id: number; services: number[] };

export const createFakeUnits = (now: Date): FakeUnit[] => {
  const random = createRandom(20240115);
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
  const units: FakeUnit[] = [];
  let id = 1000;

  UNIT_SPECS.forEach(({ prefix, property, services }) => {
    services.forEach((unitServices, index) => {
      id += 1;
      const ageInDays = pick(OBSERVATION_AGES_IN_DAYS);
      const quality = pick(QUALITIES);
      const time = new Date(now.getTime() - ageInDays * DAY).toISOString();
      const name = `${prefix} ${String(index).padStart(2, "0")}`;

      const observation = {
        id: id * 10,
        unit: id,
        property,
        primary: true,
        quality,
        value: quality,
        time,
        expiration_time: null,
        name: { fi: quality, sv: quality, en: quality },
      };

      const unit: FakeUnit = {
        id,
        name: { fi: name, sv: `${name} SV`, en: `${name} EN` },
        location: { type: "Point", coordinates: [24.9 + random() * 0.2, 60.1 + random() * 0.2] },
        street_address: { fi: `Katu ${id}` },
        municipality: "helsinki",
        services: unitServices,
        observations: [observation],
        connections: [],
        extra: {},
      };

      // Shape the data so that the filters have something to match
      if (unitServices.includes(UnitServices.SKI_TRACK)) {
        if (index % 2 === 0) unit.extra["lipas.skiTrackFreestyle"] = 1;
        if (index % 3 === 0) unit.extra["lipas.skiTrackTraditional"] = 1;
      }
      if (
        unitServices.includes(UnitServices.DOG_SKI_TRACK) ||
        (unitServices.includes(UnitServices.SKI_TRACK) && index % 4 === 0)
      ) {
        unit.connections = [
          { section_type: "LINK", tags: [UnitConnectionTags.DOG_SKIJORING_TRACK], name: { fi: "Koiralatu" } },
        ];
      }

      // Missing or non-primary observations
      if (index === 1 && prefix === "Hiihtolatu") unit.observations = [];
      if (index === 2 && prefix === "Hiihtolatu") unit.observations = [{ ...observation, primary: false }];
      if (index === 1 && prefix === "Luistelukenttä") delete unit.observations;

      units.push(unit);
    });
  });

  return units;
};

export type FakeApiOptions = {
  pageSize?: number;
  failSeasonalUnits?: boolean;
  failSportUnits?: boolean;
  failServices?: boolean;
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const toServiceIds = (url: URL) =>
  (url.searchParams.get("service") ?? "")
    .split(",")
    .filter(Boolean)
    .map(Number);

// The request for all on-season units is the only one that spans several sports
const isSeasonalRequest = (serviceIds: number[]) =>
  serviceIds.includes(UnitServices.SKI_TRACK) &&
  (serviceIds.includes(UnitServices.ICE_SKATING_FIELD) ||
    serviceIds.includes(UnitServices.SWIMMING_PLACE));

export const installFakeApi = (units: FakeUnit[], options: FakeApiOptions = {}) => {
  const { pageSize = 30 } = options;
  const requests: string[] = [];

  const withService = (serviceIds: number[]) =>
    serviceIds.length === 0
      ? units
      : units.filter((unit) => unit.services.some((id) => serviceIds.includes(id)));

  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input: any) => {
    const request = input instanceof Request ? input : new Request(input);
    const url = new URL(request.url);
    requests.push(`${url.pathname}${url.search}`);

    if (url.pathname.endsWith("/service/")) {
      if (options.failServices) return json({}, 500);
      const serviceIds = Object.values(UnitServices);
      return json({
        results: serviceIds.map((id) => ({ id, name: { fi: `Palvelu ${id}` } })),
      });
    }

    if (url.pathname.endsWith("/search/")) {
      const input = (url.searchParams.get("input") ?? "").toLowerCase();
      const results = withService(toServiceIds(url)).filter((unit) =>
        unit.name.fi.toLowerCase().includes(input),
      );
      return json({ results });
    }

    if (url.pathname.endsWith("/unit/")) {
      const serviceIds = toServiceIds(url);
      if (options.failSeasonalUnits && isSeasonalRequest(serviceIds)) return json({}, 500);
      if (options.failSportUnits && !isSeasonalRequest(serviceIds)) return json({}, 500);

      const page = Number(url.searchParams.get("page") ?? 1);
      const matching = withService(serviceIds);
      const results = matching.slice((page - 1) * pageSize, page * pageSize);
      const hasNext = page * pageSize < matching.length;

      let next: string | null = null;
      if (hasNext) {
        const nextUrl = new URL(url.toString());
        nextUrl.searchParams.set("page", String(page + 1));
        next = nextUrl.toString();
      }

      return json({ count: matching.length, next, previous: null, results });
    }

    return json({}, 404);
  });

  return { spy, requests };
};
