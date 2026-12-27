import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import { StatsCollection, SiteFooter, SiteHeader } from "@/components/SiteFormat";
import { useState, useEffect, useMemo, useRef, useCallback, JSX, ReactNode } from "react";
import { Button, ButtonGroup, HeroUIProvider } from "@heroui/react";
import { ThemeProvider } from "next-themes";
import { createTranslateFunction, getHreflang, LocaleProps, TranslateFunction } from "@/locale/i18n";
import { VehicleSelector } from "../components";
import { getNextTollChange, NextTollChangeInfo, TollChangeDirection } from "../tollUtils";
import { getTunnelPagePath, TUNNEL_SLUG_BY_REGISTRY_KEY } from "../tunnelData";
import publicHolidayData from "../data/public_holidays.json";
import registryInfo from "../data/registry.insider.json";
import tollData from "../data/tolls.json";

const SegmentMap = dynamic(() => import("./SegmentMap"), {
  ssr: false,
  loading: () => (
    <div className="card-base-min mb-6 h-[450px] flex items-center justify-center text-gray-500 font-mono">
      Loading IRN Network Map...
    </div>
  ),
});

// ─── Type definitions ─────────────────────────────────────────────────────────

type LocalizedString = string | { id: string };

type VehicleTypeIdentifier = keyof typeof registryInfo.vehicleTypes;

type HKTunnelIdentifier = keyof typeof registryInfo.tunnels;

type TrafficSource = "journey" | "detector";

interface JTIIndicator {
  loc: string;
  dest: string;
  approachMinutes: number;
  mapUrl?: string;
}

interface IrnSegment {
  id: string;
  name: string;
  type: "approach" | "bore";
}

interface DirectionRoute {
  direction: string;
  fromEntrance: number;
  loc?: string;
  dest?: string;
  approachMinutes?: number;
  speedLimitKmh?: number;
  approachSpeedLimitKmh?: number;
  indicators?: JTIIndicator[];
  irnSegments?: IrnSegment[];
}

interface TunnelInfo {
  name: LocalizedString;
  category: string;
  color: string;
  trafficSource: TrafficSource;
  lengthKm: number;
  maxLegalSpeedKmh?: number;
  entrances: Coordinates[];
  journeyRoutes: DirectionRoute[];
}

function getTunnelInfo(key: HKTunnelIdentifier): TunnelInfo {
  return registryInfo.tunnels[key] as unknown as TunnelInfo;
}

enum SortMode {
  Default,
  Nearest,
}

enum TrafficStatus {
  Unknown,
  Smooth,
  Slow,
  Congested,
  Closed,
}

interface DebugIndicatorInfo {
  loc: string;
  dest: string;
  rawMinutes: number | null;
  approachMinutes: number;
  netMinutes: number | null;
  status: TrafficStatus;
  mapUrl?: string;
}

interface DebugIrnSegment {
  id: string;
  name: string;
  type: "approach" | "bore";
  speedKmh: number | null;
}

interface JourneyReading {
  status: TrafficStatus;
  minutes: number | null;
  speedKmh?: number | null;
  speedLimitKmh?: number | null;
  debugIndicators?: DebugIndicatorInfo[];
  debugIrnSegments?: DebugIrnSegment[];
  debugGovSpeedKmh?: number | null;
  debugIrnMinutes?: number | null;
  debugJtisMinutes?: number | null;
  debugThresholds?: {
    slowMinutes: number;
    congestedMinutes: number;
  };
}

interface Coordinates {
  lat: number;
  lng: number;
}

interface TunnelGroup {
  labelId: string;
  category: string;
}

interface GroupedTunnel {
  key: HKTunnelIdentifier;
  distanceKm: number | null;
}

const TUNNEL_GROUPS: TunnelGroup[] = [
  { labelId: "group.harbour", category: "harbour" },
  { labelId: "group.other", category: "other" },
];

interface NumberRange {
  range: number[];
}

interface TollPeriod {
  type: string;
  name: LocalizedString;
  timeRange: string;
  toll: number | NumberRange;
}

interface CurrentTollResult {
  message: string;
  isTransitionTime?: true;
}

interface CurrentPeriodInfo {
  periodType: string;
  nameId: string;
}

interface TimeOffsetOption {
  minutes: number;
  zhLabel: string;
  enLabel: string;
}

interface VehicleTabItem {
  key: VehicleTypeIdentifier;
  icon: string;
  zhLabel: string;
  enLabel: string;
}

interface HarbourShortLabel {
  code: string;
  subtitle: string;
}

interface CompactCountdownProps {
  nextChange: NextTollChangeInfo | null;
}

const TIME_OFFSETS: TimeOffsetOption[] = [
  { minutes: 0, zhLabel: "現在", enLabel: "Now" },
  { minutes: 15, zhLabel: "+15分", enLabel: "+15m" },
  { minutes: 30, zhLabel: "+30分", enLabel: "+30m" },
  { minutes: 60, zhLabel: "+1小時", enLabel: "+1 hr" },
];

const MOBILE_VEHICLE_TABS: VehicleTabItem[] = [
  { key: "privateCar", icon: "🚗", zhLabel: "私家車", enLabel: "Car" },
  { key: "motorcycle", icon: "🏍️", zhLabel: "電單車", enLabel: "Moto" },
  { key: "taxi", icon: "🚕", zhLabel: "的士", enLabel: "Taxi" },
  { key: "light_commercial", icon: "🚐", zhLabel: "輕貨", enLabel: "Van" },
  { key: "commercial", icon: "🚛", zhLabel: "重貨", enLabel: "Truck" },
];

const EN_HARBOUR_SHORT_LABELS: Partial<Record<HKTunnelIdentifier, HarbourShortLabel>> = {
  whc: { code: "WHC", subtitle: "Western" },
  cht: { code: "CHT", subtitle: "Cross-Harbour" },
  ehc: { code: "EHC", subtitle: "Eastern" },
};

interface BadgeColors {
  background: string;
  text: string;
}

interface AlertBadgeProps {
  background: string;
  text: string;
  children: ReactNode;
}

interface TrafficRowsProps {
  tunnelKey: HKTunnelIdentifier;
  journeyReadings: Record<string, JourneyReading> | null;
  irnSpeeds: Record<string, number> | null;
  sortMode: SortMode;
  userCoords: Coordinates | null;
  lang?: string;
  isDebug: boolean;
  t: TranslateFunction;
}

interface TollCardProps {
  tunnelKey: HKTunnelIdentifier;
  vehicle: VehicleTypeIdentifier;
  nextChange: NextTollChangeInfo | null;
  currentDate: Date | null;
  isPublicHoliday: boolean;
  isClient: boolean;
  journeyReadings: Record<string, JourneyReading> | null;
  irnSpeeds: Record<string, number> | null;
  sortMode: SortMode;
  userCoords: Coordinates | null;
  lang?: string;
  isDebug: boolean;
  t: TranslateFunction;
}

interface ScheduleContext {
  isHolidaySchedule: boolean;
  currentTimeStr: string;
}

// ─── Pure utility functions ───────────────────────────────────────────────────

function resolveLocalizedString(value: LocalizedString, t: TranslateFunction): string {
  if (typeof value === "string") return value;
  return t(value.id);
}

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function isTimeInRange(time: string, start: string, end: string): boolean {
  const timeMinutes = timeToMinutes(time);
  const startMinutes = timeToMinutes(start);
  const endMinutes = timeToMinutes(end);
  if (startMinutes <= endMinutes) {
    return timeMinutes >= startMinutes && timeMinutes <= endMinutes;
  }
  return timeMinutes >= startMinutes || timeMinutes <= endMinutes;
}

function getHongKongDate(utcDate: Date): { date: Date; dateString: string; timeString: string; dayOfWeek: number } {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(utcDate).reduce(
    (acc, part) => {
      acc[part.type] = part.value;
      return acc;
    },
    {} as Record<string, string>,
  );
  const hkDate = new Date(`${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`);
  return {
    date: hkDate,
    dateString: `${parts.year}${parts.month}${parts.day}`,
    timeString: `${parts.hour}:${parts.minute}`,
    dayOfWeek: hkDate.getDay(),
  };
}

function haversineKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number): number => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function nearestEntranceKm(entrances: Coordinates[], coords: Coordinates): number {
  return Math.min(...entrances.map((e) => haversineKm(coords, e)));
}

function nearestEntranceIndex(entrances: Coordinates[], coords: Coordinates): number {
  let bestIndex = 0;
  let bestDistance = Infinity;
  entrances.forEach((e, i) => {
    const d = haversineKm(coords, e);
    if (d < bestDistance) {
      bestDistance = d;
      bestIndex = i;
    }
  });
  return bestIndex;
}

const COORDS_STORAGE_KEY = "hk-tunnel-coords";

function readStoredCoords(): Coordinates | null {
  try {
    const raw = localStorage.getItem(COORDS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Coordinates;
    if (typeof parsed?.lat === "number" && typeof parsed?.lng === "number") return parsed;
  } catch {
    /* ignore */
  }
  return null;
}

function storeCoords(coords: Coordinates): void {
  try {
    localStorage.setItem(COORDS_STORAGE_KEY, JSON.stringify(coords));
  } catch {
    /* ignore */
  }
}

function isValidVehicle(v: string): v is VehicleTypeIdentifier {
  return Object.keys(registryInfo.vehicleTypes).includes(v);
}

function isValidTunnel(t: string): t is HKTunnelIdentifier {
  return Object.keys(registryInfo.tunnels).includes(t);
}

// ─── Live feed URLs and parsers ───────────────────────────────────────────────

const JOURNEY_TIME_URL = "https://resource.data.one.gov.hk/td/jss/Journeytimev2.xml";
const JOURNEY_REFRESH_MS = 120000;

function journeyKey(loc: string, dest: string): string {
  return `${loc}|${dest}`;
}

function parseJourneyTimes(xml: string): Record<string, JourneyReading> {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  const readings: Record<string, JourneyReading> = {};
  Array.from(doc.getElementsByTagName("jtis_journey_time")).forEach((node) => {
    const value = (tag: string): string => node.getElementsByTagName(tag)[0]?.textContent?.trim() ?? "";
    const loc = value("LOCATION_ID");
    const dest = value("DESTINATION_ID");
    if (!loc || !dest) return;
    const journeyType = Number(value("JOURNEY_TYPE"));
    const journeyData = Number(value("JOURNEY_DATA"));
    if (journeyType === 2) {
      if (journeyData === 3) readings[journeyKey(loc, dest)] = { status: TrafficStatus.Closed, minutes: null };
      return;
    }
    const colourStatus: Record<number, TrafficStatus> = {
      1: TrafficStatus.Congested,
      2: TrafficStatus.Slow,
      3: TrafficStatus.Smooth,
    };
    const status = colourStatus[Number(value("COLOUR_ID"))] ?? TrafficStatus.Unknown;
    readings[journeyKey(loc, dest)] = { status, minutes: journeyData > 0 ? journeyData : null };
  });
  return readings;
}

const IRN_SPEED_URL = "https://resource.data.one.gov.hk/td/traffic-detectors/irnAvgSpeed-all.xml";
const IRN_REFRESH_MS = 60000;

function parseIrnSpeeds(xml: string): Record<string, number> {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  const speeds: Record<string, number> = {};
  Array.from(doc.getElementsByTagName("segment")).forEach((seg) => {
    const id = seg.getElementsByTagName("segment_id")[0]?.textContent?.trim();
    const valid = seg.getElementsByTagName("valid")[0]?.textContent?.trim();
    const speed = Number(seg.getElementsByTagName("speed")[0]?.textContent);
    if (id && valid === "Y" && speed > 0) {
      speeds[id] = speed;
    }
  });
  return speeds;
}

// ─── Traffic status logic ─────────────────────────────────────────────────────

function speedCongestionStatus(tunnel: TunnelInfo, minutes: number, speedLimitKmh: number = 70): TrafficStatus {
  if (!(minutes > 0)) return TrafficStatus.Unknown;
  const effectiveLimit = speedLimitKmh || tunnel.maxLegalSpeedKmh || 70;
  const avgSpeedKmh = (tunnel.lengthKm / (minutes * 60)) * 3600;
  if (avgSpeedKmh < effectiveLimit * 0.15) return TrafficStatus.Congested;
  if (avgSpeedKmh < effectiveLimit * 0.4) return TrafficStatus.Slow;
  return TrafficStatus.Unknown;
}

function adjustMinutesForStatus(tunnel: TunnelInfo, status: TrafficStatus, minutes: number | null): number | null {
  if (minutes === null) return minutes;
  const limit = tunnel.maxLegalSpeedKmh || 70;
  if (status === TrafficStatus.Slow) {
    return Math.max(minutes, Math.round((tunnel.lengthKm / (limit * 0.5)) * 60));
  }
  if (status === TrafficStatus.Congested) {
    return Math.max(minutes, Math.round((tunnel.lengthKm / Math.max(15, limit * 0.2)) * 60));
  }
  return minutes;
}

function readingForRoute(
  tunnel: TunnelInfo,
  route: DirectionRoute,
  journeyReadings: Record<string, JourneyReading> | null,
  irnSpeeds: Record<string, number> | null,
): JourneyReading | null {
  const routeLimit = route.speedLimitKmh || tunnel.maxLegalSpeedKmh || 70;
  const floorMinutes = Math.round((tunnel.lengthKm * 1000) / (routeLimit / 3.6) / 60);

  const debugThresholds = {
    slowMinutes: Math.floor((tunnel.lengthKm * 60) / (routeLimit * 0.4)) + 1,
    congestedMinutes: Math.floor((tunnel.lengthKm * 60) / (routeLimit * 0.15)) + 1,
  };

  const debugIrnSegments: DebugIrnSegment[] = [];
  if (route.irnSegments && route.irnSegments.length > 0) {
    for (const seg of route.irnSegments) {
      const spd = irnSpeeds && typeof irnSpeeds[seg.id] === "number" ? Math.round(irnSpeeds[seg.id]) : null;
      debugIrnSegments.push({ id: seg.id, name: seg.name, type: seg.type, speedKmh: spd });
    }
  }

  const candidateIndicators: JTIIndicator[] =
    route.indicators && route.indicators.length > 0
      ? route.indicators
      : route.loc && route.dest
        ? [{ loc: route.loc, dest: route.dest, approachMinutes: route.approachMinutes || 0 }]
        : [];

  const debugIndicators: DebugIndicatorInfo[] = [];
  const validItems: { netMinutes: number; status: TrafficStatus }[] = [];

  if (candidateIndicators.length > 0 && journeyReadings) {
    for (const ind of candidateIndicators) {
      const rawReading = journeyReadings[journeyKey(ind.loc, ind.dest)] ?? null;
      if (rawReading && rawReading.minutes !== null && rawReading.minutes > 0) {
        const netMinutes = Math.max(floorMinutes, rawReading.minutes - ind.approachMinutes);
        validItems.push({ netMinutes, status: rawReading.status });
        debugIndicators.push({
          loc: ind.loc,
          dest: ind.dest,
          rawMinutes: rawReading.minutes,
          approachMinutes: ind.approachMinutes,
          netMinutes,
          status: rawReading.status,
          mapUrl: ind.mapUrl,
        });
      } else {
        debugIndicators.push({
          loc: ind.loc,
          dest: ind.dest,
          rawMinutes: rawReading ? rawReading.minutes : null,
          approachMinutes: ind.approachMinutes,
          netMinutes: null,
          status: rawReading ? rawReading.status : TrafficStatus.Unknown,
          mapUrl: ind.mapUrl,
        });
      }
    }
  }

  const validBoreSpeeds = debugIrnSegments
    .filter((s) => s.type === "bore" && s.speedKmh !== null && s.speedKmh > 0)
    .map((s) => s.speedKmh as number);
  const govSpeed =
    validBoreSpeeds.length > 0 ? validBoreSpeeds.reduce((a, b) => a + b, 0) / validBoreSpeeds.length : null;
  const irnMinutes =
    govSpeed !== null
      ? Math.max(floorMinutes, Math.round((tunnel.lengthKm / Math.min(govSpeed, routeLimit)) * 60))
      : null;

  let jtisBestMinutes: number | null = null;
  let jtisStatus: TrafficStatus = TrafficStatus.Unknown;
  if (validItems.length > 0) {
    let best = validItems[0];
    for (const item of validItems) if (item.netMinutes < best.netMinutes) best = item;
    jtisBestMinutes = best.netMinutes;
    const minutesBasedEffectiveStatus = speedCongestionStatus(tunnel, jtisBestMinutes, routeLimit);
    jtisStatus = Math.max(best.status, minutesBasedEffectiveStatus) as TrafficStatus;
  }

  // 1. Primary: JTIS journey boards
  if (jtisBestMinutes !== null) {
    const finalMinutes = adjustMinutesForStatus(tunnel, jtisStatus, jtisBestMinutes);
    let finalSpeedKmh: number | null = null;
    if (finalMinutes != null && finalMinutes > 0) {
      finalSpeedKmh = Math.round((tunnel.lengthKm / finalMinutes) * 60);
    }

    return {
      status: jtisStatus,
      minutes: finalMinutes,
      speedKmh: finalSpeedKmh,
      speedLimitKmh: routeLimit,
      debugIrnSegments: debugIrnSegments.length > 0 ? debugIrnSegments : undefined,
      debugIndicators: debugIndicators.length > 0 ? debugIndicators : undefined,
      debugGovSpeedKmh: govSpeed !== null ? Math.round(govSpeed) : undefined,
      debugIrnMinutes: irnMinutes,
      debugJtisMinutes: jtisBestMinutes,
      debugThresholds,
    };
  }

  // 2. Fallback: IRN Segments (Tunnel bore only)
  if (govSpeed !== null && irnMinutes !== null) {
    const smoothThresh = routeLimit * 0.75;
    const slowThresh = routeLimit * 0.4;
    const status =
      govSpeed >= smoothThresh
        ? TrafficStatus.Smooth
        : govSpeed >= slowThresh
          ? TrafficStatus.Slow
          : TrafficStatus.Congested;

    return {
      status,
      minutes: irnMinutes,
      speedKmh: Math.round(govSpeed),
      speedLimitKmh: routeLimit,
      debugIrnSegments: debugIrnSegments.length > 0 ? debugIrnSegments : undefined,
      debugIndicators: debugIndicators.length > 0 ? debugIndicators : undefined,
      debugGovSpeedKmh: Math.round(govSpeed),
      debugIrnMinutes: irnMinutes,
      debugJtisMinutes: jtisBestMinutes,
      debugThresholds,
    };
  }

  return null;
}

const TRAFFIC_COLORS: Record<TrafficStatus, BadgeColors> = {
  [TrafficStatus.Unknown]: { background: "bg-gray-100 dark:bg-gray-800", text: "text-gray-800 dark:text-gray-200" },
  [TrafficStatus.Smooth]: { background: "bg-green-100 dark:bg-green-900", text: "text-green-800 dark:text-green-200" },
  [TrafficStatus.Slow]: { background: "bg-amber-100 dark:bg-amber-900", text: "text-amber-800 dark:text-amber-200" },
  [TrafficStatus.Congested]: { background: "bg-red-100 dark:bg-red-900", text: "text-red-800 dark:text-red-200" },
  [TrafficStatus.Closed]: { background: "bg-red-100 dark:bg-red-900", text: "text-red-800 dark:text-red-200" },
};

// ─── Toll logic ───────────────────────────────────────────────────────────────

function getScheduleContext(currentTime: Date, isPublicHoliday: boolean): ScheduleContext {
  const hkInfo = getHongKongDate(currentTime);
  return { isHolidaySchedule: hkInfo.dayOfWeek === 0 || isPublicHoliday, currentTimeStr: hkInfo.timeString };
}

function getCurrentTollForTunnel(
  selectedVehicle: VehicleTypeIdentifier,
  tunnelKey: HKTunnelIdentifier,
  currentTime: Date | null,
  isPublicHoliday: boolean,
  isClient: boolean,
  t: TranslateFunction,
): CurrentTollResult {
  if (!currentTime || !isClient) return { message: t("loading") };
  const vehicle = tollData.vehicleTypes[selectedVehicle];
  const tunnel = tollData.tunnels[tunnelKey];
  if (vehicle.fixedTolls && tunnelKey in vehicle.fixedTolls) {
    return { message: `$${vehicle.fixedTolls[tunnelKey as keyof typeof vehicle.fixedTolls]}` };
  }
  if (!tunnel || !("timeVaryingTolls" in tunnel)) return { message: t("unableToCalculate") };
  const { isHolidaySchedule, currentTimeStr } = getScheduleContext(currentTime, isPublicHoliday);
  const timeSlots = isHolidaySchedule ? tunnel.timeVaryingTolls.sundays_and_holidays : tunnel.timeVaryingTolls.weekdays;
  for (const period of timeSlots.periods) {
    const [startTime, endTime] = period.timeRange.split(" - ");
    if (isTimeInRange(currentTimeStr, startTime, endTime)) {
      const tollForTunnel = period.toll;
      if (typeof tollForTunnel === "object" && "range" in tollForTunnel) {
        const [min, max] = tollForTunnel.range;
        const timePeriod = Math.trunc((timeToMinutes(currentTimeStr) - timeToMinutes(startTime)) / 2);
        const currentToll = min > max ? min - timePeriod * 2 : min + timePeriod * 2;
        if ("multiplier" in vehicle) {
          return { message: `$${(currentToll * vehicle.multiplier).toFixed(1)}`, isTransitionTime: true };
        }
        return { message: `$${currentToll}`, isTransitionTime: true };
      } else {
        if ("multiplier" in vehicle) {
          return { message: `$${Math.round(tollForTunnel * vehicle.multiplier * 10) / 10}` };
        }
        return { message: `$${tollForTunnel}` };
      }
    }
  }
  return { message: t("unableToCalculate") };
}

/**
 * Returns the active tariff period metadata for a time-varying tunnel at the given time.
 */
function getCurrentPeriodForTunnel(
  tunnelKey: HKTunnelIdentifier,
  currentTime: Date | null,
  isPublicHoliday: boolean,
): CurrentPeriodInfo | null {
  if (!currentTime) return null;
  const tunnel = tollData.tunnels[tunnelKey];
  if (!tunnel || !("timeVaryingTolls" in tunnel)) return null;
  const { isHolidaySchedule, currentTimeStr } = getScheduleContext(currentTime, isPublicHoliday);
  const timeSlots = isHolidaySchedule ? tunnel.timeVaryingTolls.sundays_and_holidays : tunnel.timeVaryingTolls.weekdays;
  for (const period of timeSlots.periods) {
    const [startTime, endTime] = period.timeRange.split(" - ");
    if (isTimeInRange(currentTimeStr, startTime, endTime)) {
      if (typeof period.name === "string") return null;
      return { periodType: period.type, nameId: period.name.id };
    }
  }
  return null;
}

// ─── UI components ────────────────────────────────────────────────────────────

function CompactTollCountdown({ nextChange }: CompactCountdownProps): JSX.Element | null {
  if (!nextChange) return null;
  const isIncrease = nextChange.direction === TollChangeDirection.Increase;
  const arrow = isIncrease ? "↑" : "↓";
  const compactColors = isIncrease
    ? "bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-200"
    : "bg-green-50 dark:bg-green-950/60 border-green-300 dark:border-green-400/40 text-green-800 dark:text-green-200";
  const ringFill = isIncrease ? "text-amber-600 dark:text-amber-400" : "text-green-700 dark:text-green-400";
  const progress = Math.max(0, Math.min(1, 1 - nextChange.minutesUntil / 60));
  const dash = Math.round(progress * 60);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-0.5 text-[15.5px] sm:text-base font-bold tabular-nums whitespace-nowrap ${compactColors}`}
    >
      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="3.2" />
        <circle
          cx="12"
          cy="12"
          r="9.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeDasharray={`${dash} 60`}
          transform="rotate(-90 12 12)"
          className={ringFill}
        />
      </svg>
      <span>{`${nextChange.targetTime} ${arrow} ${nextChange.nextTollDisplay}`}</span>
    </span>
  );
}

function AlertBadge({ background, text, children }: AlertBadgeProps): JSX.Element {
  return (
    <span
      className={`text-[1.45rem] md:text-lg ${background} ${text} px-3 rounded-md font-medium inline-block text-center`}
    >
      {children}
    </span>
  );
}

function TrafficRows({
  tunnelKey,
  journeyReadings,
  irnSpeeds,
  sortMode,
  userCoords,
  lang,
  isDebug,
  t,
}: TrafficRowsProps): JSX.Element | null {
  const tunnel = getTunnelInfo(tunnelKey);
  const routes = tunnel.journeyRoutes;

  const activeRoutes = useMemo(() => {
    if (!routes) return [];
    if (sortMode === SortMode.Nearest && userCoords) {
      const nearIndex = nearestEntranceIndex(tunnel.entrances, userCoords);
      const towards = routes.filter((route) => route.fromEntrance === nearIndex);
      if (towards.length > 0) return towards;
    }
    return routes;
  }, [sortMode, userCoords, routes, tunnel.entrances]);

  if (activeRoutes.length === 0) return null;

  const isZh = lang === "zh";
  const unitText = isZh ? "分鐘" : "min";
  const rows = activeRoutes.map((route) => ({
    route,
    reading: readingForRoute(tunnel, route, journeyReadings, irnSpeeds),
  }));

  const TRAFFIC_LABEL_IDS: Record<TrafficStatus, string> = {
    [TrafficStatus.Unknown]: "traffic.unavailable",
    [TrafficStatus.Smooth]: "traffic.smooth",
    [TrafficStatus.Slow]: "traffic.slow",
    [TrafficStatus.Congested]: "traffic.congested",
    [TrafficStatus.Closed]: "traffic.closed",
  };

  return (
    <div className="flex flex-col gap-1.5 py-1">
      {rows.map(({ route, reading }) => {
        const status = reading ? reading.status : TrafficStatus.Unknown;
        const isSlow = status === TrafficStatus.Slow;
        const isCongested = status === TrafficStatus.Congested || status === TrafficStatus.Closed;
        const etaColorClass = isCongested
          ? "text-red-800 dark:text-red-400"
          : isSlow
            ? "text-red-600 dark:text-red-300"
            : "text-neutral-900 dark:text-neutral-100";
        const pulse = reading ? "" : "animate-pulse";
        const minutesLabel = reading && reading.minutes !== null ? String(reading.minutes) : "--";
        const colors = TRAFFIC_COLORS[status];

        return (
          <div key={route.direction} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[1.45rem] sm:text-xl font-bold leading-tight text-neutral-900 dark:text-neutral-100">
                {t(`direction.${route.direction}`)}
              </span>
              <span className={`inline-flex items-baseline whitespace-nowrap leading-tight ${etaColorClass} ${pulse}`}>
                <span className="text-[1.75rem] sm:text-2xl font-semibold tabular-nums tracking-tight">
                  {minutesLabel}
                </span>
                <span className="text-[1.35rem] sm:text-xl font-bold ml-1">{unitText}</span>
              </span>
            </div>
            {isDebug && reading && (
              <>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <AlertBadge background={colors.background} text={colors.text}>
                    {t(TRAFFIC_LABEL_IDS[reading.status])}
                  </AlertBadge>
                  {reading.speedKmh != null && (
                    <AlertBadge background={colors.background} text={colors.text}>
                      {t("traffic.speed", String(reading.speedKmh))}
                    </AlertBadge>
                  )}
                  {reading.speedLimitKmh != null && (
                    <AlertBadge
                      background="bg-gray-200/80 dark:bg-gray-800 border border-gray-300 dark:border-gray-700"
                      text="text-gray-700 dark:text-gray-300"
                    >
                      {t("traffic.speedLimit", String(reading.speedLimitKmh))}
                    </AlertBadge>
                  )}
                </div>
                {((reading.debugIrnSegments && reading.debugIrnSegments.length > 0) ||
                  (reading.debugIndicators && reading.debugIndicators.length > 0) ||
                  Boolean(reading.debugThresholds)) && (
                  <div className="text-xs font-mono text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/80 px-2.5 py-2 rounded border border-gray-200 dark:border-gray-800 flex flex-col gap-1 leading-relaxed">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Debug:</span>
                    <ul className="list-disc list-inside space-y-1 pl-1">
                      {reading.debugIrnSegments && reading.debugIrnSegments.length > 0 && (
                        <li>
                          <span className="font-semibold text-purple-700 dark:text-purple-300">IRN: </span>
                          {reading.debugIrnSegments.map((s) => (
                            <span key={s.id} className="inline-flex items-center mr-1.5">
                              [{s.id} ({s.name}): {s.speedKmh != null ? `${s.speedKmh}km/h` : "N/A"}]
                            </span>
                          ))}
                          {reading.debugGovSpeedKmh != null && reading.debugIrnMinutes != null && (
                            <span className="font-semibold text-purple-800 dark:text-purple-200">
                              {`-> ${reading.debugGovSpeedKmh}km/h, ${reading.debugIrnMinutes} mins`}
                            </span>
                          )}
                        </li>
                      )}
                      {reading.debugIndicators && reading.debugIndicators.length > 0 && (
                        <li>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">JTIS: </span>
                          {reading.debugIndicators.map((dbg) => (
                            <span key={`${dbg.loc}-${dbg.dest}`} className="inline-flex items-center mr-1.5">
                              [
                              {dbg.mapUrl ? (
                                <a
                                  href={dbg.mapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 dark:text-blue-400 font-semibold underline hover:text-blue-800 dark:hover:text-blue-300"
                                  title={`Google Maps route from ${dbg.loc} to tunnel entrance`}
                                >
                                  {dbg.loc}
                                </a>
                              ) : (
                                <span className="font-semibold">{dbg.loc}</span>
                              )}
                              : {dbg.rawMinutes != null ? `${dbg.rawMinutes}m` : "N/A"}-{dbg.approachMinutes}m
                              {dbg.netMinutes != null ? `=${dbg.netMinutes}m` : ""}]
                            </span>
                          ))}
                          {reading.debugJtisMinutes != null && (
                            <span className="font-semibold text-blue-700 dark:text-blue-300">
                              {`-> ${reading.debugJtisMinutes} mins`}
                            </span>
                          )}
                        </li>
                      )}
                      {reading.debugThresholds && (
                        <li>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            [
                            <span className="text-amber-600 dark:text-amber-400">
                              Slow: ≥{reading.debugThresholds.slowMinutes}m
                            </span>
                            ,{" "}
                            <span className="text-red-600 dark:text-red-400">
                              Congested: ≥{reading.debugThresholds.congestedMinutes}m
                            </span>
                            ]
                          </span>
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

function HKTollCard(props: TollCardProps): JSX.Element {
  const { tunnelKey, nextChange, vehicle, currentDate, isPublicHoliday, isClient } = props;
  const { journeyReadings, irnSpeeds, sortMode, userCoords, lang, isDebug, t } = props;
  const tollResult = getCurrentTollForTunnel(vehicle, tunnelKey, currentDate, isPublicHoliday, isClient, t);
  const tunnel = getTunnelInfo(tunnelKey);
  const slug = TUNNEL_SLUG_BY_REGISTRY_KEY[tunnelKey];
  const detailPath = getTunnelPagePath(slug, lang ?? "en");
  const isZh = lang === "zh";
  const enShort = !isZh ? EN_HARBOUR_SHORT_LABELS[tunnelKey] : undefined;
  const displayName = enShort ? enShort.code : resolveLocalizedString(tunnel.name, t);

  // Use a div wrapper so external Google Maps links in debug mode never nest inside an anchor tag.
  return (
    <div id={slug} className="border-b border-black/10 dark:border-white/15 pb-2.5 last:border-b-0 last:pb-0.5">
      <div className="flex gap-3 rounded-md -mx-1 px-1 py-1">
        <span
          className="w-1.5 self-stretch rounded-full shrink-0"
          style={{ backgroundColor: tunnel.color }}
          aria-hidden="true"
        />
        <div className="relative flex-1 min-w-0">
          <div className="absolute top-0 left-0 pr-28 min-w-0">
            <Link
              href={detailPath}
              className="block text-[2.2rem] sm:text-4xl font-bold leading-none tracking-tight text-neutral-950 dark:text-white no-underline hover:no-underline hover:text-blue-700 dark:hover:text-blue-400"
            >
              {displayName}
            </Link>
            {enShort && (
              <span className="block text-xs font-semibold text-neutral-500 dark:text-neutral-400 mt-0.5">
                {enShort.subtitle}
              </span>
            )}
          </div>
          <div className="flex justify-end items-start min-h-[3.3rem] sm:min-h-[3.7rem]">
            <p className="text-right text-[3.4rem] sm:text-6xl font-extrabold tabular-nums leading-[0.9] tracking-tight text-green-700 dark:text-green-400 shrink-0">
              {tollResult.message}
            </p>
          </div>
          <TrafficRows
            tunnelKey={tunnelKey}
            journeyReadings={journeyReadings}
            irnSpeeds={irnSpeeds}
            sortMode={sortMode}
            userCoords={userCoords}
            lang={lang}
            isDebug={isDebug}
            t={t}
          />
          {tollResult.isTransitionTime && (
            <div className="text-left py-1">
              <AlertBadge background="bg-amber-100 dark:bg-amber-900" text="text-amber-800 dark:text-amber-200">
                {t("transitionPeriod")}
              </AlertBadge>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="min-w-0">
              <CompactTollCountdown nextChange={nextChange} />
            </div>
            <Link
              href={detailPath}
              className="text-lg font-bold text-blue-700 dark:text-blue-400 no-underline hover:underline whitespace-nowrap shrink-0"
            >
              {isZh ? "快拍 →" : "CCTV →"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main app component ───────────────────────────────────────────────────────

interface HKTunnelsTollsInsiderAppProps {
  t: TranslateFunction;
  lang?: string;
}

function HKTunnelsTollsInsiderApp({ t, lang }: HKTunnelsTollsInsiderAppProps): JSX.Element {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleTypeIdentifier>("privateCar");
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [offsetMinutes, setOffsetMinutes] = useState<number>(0);
  const [isDebug, setIsDebug] = useState<boolean>(false);
  const [isPublicHoliday, setIsPublicHoliday] = useState<boolean>(false);
  const [isClient, setIsClient] = useState<boolean>(false);
  const [sortMode, setSortMode] = useState<SortMode>(SortMode.Default);
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);
  const [journeyReadings, setJourneyReadings] = useState<Record<string, JourneyReading> | null>(null);
  const [irnSpeeds, setIrnSpeeds] = useState<Record<string, number> | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const awaitingFirstFixRef = useRef<boolean>(false);

  const stopLocationWatch = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const startLocationWatch = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    stopLocationWatch();
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
        setUserCoords(coords);
        storeCoords(coords);
        if (awaitingFirstFixRef.current) {
          awaitingFirstFixRef.current = false;
          setSortMode(SortMode.Nearest);
          setIsLoadingLocation(false);
        }
      },
      () => {
        if (awaitingFirstFixRef.current) {
          awaitingFirstFixRef.current = false;
          setSortMode(SortMode.Default);
          setIsLoadingLocation(false);
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 30000 },
    );
  }, [stopLocationWatch]);

  useEffect(() => {
    setIsClient(true);
    setCurrentTime(new Date());
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(JOURNEY_TIME_URL);
        if (!res.ok) return;
        const xml = await res.text();
        if (!cancelled) setJourneyReadings(parseJourneyTimes(xml));
      } catch {
        /* keep last reading */
      }
    };
    load();
    const id = setInterval(load, JOURNEY_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(IRN_SPEED_URL);
        if (!res.ok) return;
        const xml = await res.text();
        if (!cancelled) setIrnSpeeds(parseIrnSpeeds(xml));
      } catch {
        /* keep last reading */
      }
    };
    load();
    const id = setInterval(load, IRN_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const holidays = useMemo(() => {
    const set = new Set<string>();
    if (publicHolidayData.vcalendar?.[0]?.vevent) {
      publicHolidayData.vcalendar[0].vevent.forEach((event) => {
        const dateStr = event.dtstart[0] as string;
        set.add(dateStr);
      });
    }
    return set;
  }, []);

  useEffect(() => {
    if (currentTime) {
      const hkInfo = getHongKongDate(currentTime);
      setIsPublicHoliday(holidays.has(hkInfo.dateString));
    }
  }, [currentTime, holidays]);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let intervalId: NodeJS.Timeout;
    const now = new Date();
    const delay = 60000 - (now.getSeconds() * 1000 + now.getMilliseconds());
    timeoutId = setTimeout(() => {
      setCurrentTime(new Date());
      intervalId = setInterval(() => setCurrentTime(new Date()), 60000);
    }, delay);
    return () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const v = searchParams.get("vehicle") ?? localStorage.getItem("hk-tunnel-vehicle");
    if (v && isValidVehicle(v)) setSelectedVehicle(v);
    const debugRaw = searchParams.get("debug");
    setIsDebug(debugRaw !== null && /^\d+$/.test(debugRaw.trim()) && Number.parseInt(debugRaw.trim(), 10) === 1);
  }, []);

  useEffect(() => {
    if (localStorage.getItem("hk-tunnel-sort") !== "nearest") return;
    const cached = readStoredCoords();
    if (!cached) return;
    setUserCoords(cached);
    setSortMode(SortMode.Nearest);
    startLocationWatch();
  }, [startLocationWatch]);

  useEffect(() => {
    if (sortMode === SortMode.Default) {
      stopLocationWatch();
      awaitingFirstFixRef.current = false;
      setIsLoadingLocation(false);
    }
  }, [sortMode, stopLocationWatch]);

  useEffect(() => stopLocationWatch, [stopLocationWatch]);

  useEffect(() => {
    localStorage.setItem("hk-tunnel-vehicle", selectedVehicle);
  }, [selectedVehicle]);

  useEffect(() => {
    localStorage.setItem("hk-tunnel-sort", sortMode === SortMode.Nearest ? "nearest" : "default");
  }, [sortMode]);

  const effectiveTime = useMemo(
    () => (currentTime ? new Date(currentTime.getTime() + offsetMinutes * 60_000) : null),
    [currentTime, offsetMinutes],
  );

  const isEffectiveHoliday = useMemo(() => {
    if (!effectiveTime) return false;
    return holidays.has(getHongKongDate(effectiveTime).dateString);
  }, [effectiveTime, holidays]);

  const whcPeriod = useMemo(
    () => (isClient ? getCurrentPeriodForTunnel("whc", effectiveTime, isEffectiveHoliday) : null),
    [isClient, effectiveTime, isEffectiveHoliday],
  );

  const whcNextChange = useMemo(
    () => (isClient ? getNextTollChange(selectedVehicle, "whc", effectiveTime, isEffectiveHoliday, holidays) : null),
    [isClient, selectedVehicle, effectiveTime, isEffectiveHoliday, holidays],
  );

  const requestNearestSort = () => {
    if (userCoords) {
      setSortMode(SortMode.Nearest);
      startLocationWatch();
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    setIsLoadingLocation(true);
    awaitingFirstFixRef.current = true;
    startLocationWatch();
  };

  const buildGroup = (category: string): GroupedTunnel[] => {
    const sortByDistance = sortMode === SortMode.Nearest && userCoords !== null;
    const tunnels: GroupedTunnel[] = Object.keys(registryInfo.tunnels)
      .filter((key): key is HKTunnelIdentifier => isValidTunnel(key) && registryInfo.tunnels[key].category === category)
      .map((key) => ({
        key,
        distanceKm: sortByDistance
          ? nearestEntranceKm(registryInfo.tunnels[key].entrances, userCoords as Coordinates)
          : null,
      }));
    if (sortByDistance) tunnels.sort((a, b) => (a.distanceKm as number) - (b.distanceKm as number));
    return tunnels;
  };

  const groupedTunnels = useMemo(() => {
    return TUNNEL_GROUPS.map((group) => ({ ...group, tunnels: buildGroup(group.category) }));
  }, [sortMode, userCoords]);

  const isZh = lang === "zh";
  const isPeakOrTransition = whcPeriod?.periodType === "peak" || whcPeriod?.periodType === "transition";
  const periodBarColor = isPeakOrTransition
    ? "text-red-600 dark:text-red-400 border-black/15 dark:border-white/15"
    : "text-neutral-700 dark:text-neutral-300 border-black/15 dark:border-white/15";

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 pb-24 sm:pb-4">
      {/* Compact Beta banner */}
      <div className="mb-2 px-2.5 py-1.5 rounded-md border bg-amber-50 dark:bg-amber-950 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-center text-xs sm:text-sm">
        <span className="font-bold">{t("insiderBanner.tag")}</span>
        {" · "}
        <a href={isZh ? "/zh/hk-tunnels-tolls/" : "/hk-tunnels-tolls/"} className="underline">
          {t("insiderBanner.officialLink")}
        </a>
        {isDebug && <span className="ml-2 font-mono font-bold text-purple-700 dark:text-purple-300">[DEBUG=1]</span>}
      </div>

      {/* Compact Header + Sort Controls */}
      <div className="flex items-center justify-between gap-2 my-2 sm:my-3">
        <h1 className="text-xl sm:text-3xl font-bold leading-tight truncate">
          <span className="sm:hidden">{t("appTitle")}</span>
          <span className="hidden sm:inline">{t("pageHeading")}</span>
        </h1>
        <ButtonGroup size="sm" className="shrink-0">
          <Button
            color={sortMode === SortMode.Default ? "primary" : "default"}
            onPress={() => setSortMode(SortMode.Default)}
            className="text-sm font-bold"
          >
            {t("sortDefault")}
          </Button>
          <Button
            color={sortMode === SortMode.Nearest || isLoadingLocation ? "primary" : "default"}
            className={`text-sm font-bold ${userCoords || isLoadingLocation ? "" : "hk-tunnel-glow"}`}
            onPress={requestNearestSort}
            isLoading={isLoadingLocation}
          >
            {isZh ? "最近" : "Near"}
          </Button>
        </ButtonGroup>
      </div>

      {/* Crossing-Time Scrubber */}
      <div className="grid grid-cols-4 gap-1.5 mb-2.5">
        {TIME_OFFSETS.map((option) => (
          <Button
            key={option.minutes}
            size="sm"
            color={offsetMinutes === option.minutes ? "primary" : "default"}
            onPress={() => setOffsetMinutes(option.minutes)}
            className="text-sm sm:text-base font-bold h-9 min-w-0"
          >
            {isZh ? option.zhLabel : option.enLabel}
          </Button>
        ))}
      </div>

      {/* Desktop Vehicle Selector */}
      <div className="hidden sm:block">
        <VehicleSelector t={t} selectedVehicle={selectedVehicle} onSelectVehicle={setSelectedVehicle} />
      </div>

      {/* Current Toll Display */}
      <div className="space-y-4">
        {groupedTunnels.map((group, groupIndex) => {
          const tunnels = group.tunnels;
          if (tunnels.length === 0) return null;
          return (
            <div key={group.category} className="card-base-min" id={`tunnels-${group.category}`}>
              {groupIndex === 0 && whcPeriod ? (
                <div className={`rounded-lg border px-2.5 py-1.5 mb-2 text-sm font-bold truncate ${periodBarColor}`}>
                  {t(whcPeriod.nameId)}
                  {whcNextChange
                    ? ` · ${whcNextChange.targetTime} ${whcNextChange.direction === TollChangeDirection.Increase ? "↑" : "↓"} ${whcNextChange.nextTollDisplay}`
                    : ""}
                </div>
              ) : groupIndex > 0 ? (
                <div className="border-b border-black/15 dark:border-white/20 pb-1 mb-2">
                  <span className="text-xl md:text-lg font-bold">{t(group.labelId)}</span>
                </div>
              ) : null}
              <div className="space-y-2">
                {tunnels.map(({ key }) => (
                  <HKTollCard
                    key={key}
                    tunnelKey={key}
                    nextChange={
                      isClient ? getNextTollChange(selectedVehicle, key, effectiveTime, isEffectiveHoliday, holidays) : null
                    }
                    vehicle={selectedVehicle}
                    currentDate={effectiveTime}
                    isPublicHoliday={isEffectiveHoliday}
                    isClient={isClient}
                    journeyReadings={journeyReadings}
                    irnSpeeds={irnSpeeds}
                    sortMode={sortMode}
                    userCoords={userCoords}
                    lang={lang}
                    isDebug={isDebug}
                    t={t}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* IRN Segment Map (debug=1 only) */}
      {isDebug && (
        <div className="mt-4">
          <SegmentMap irnSpeeds={irnSpeeds} t={t} />
        </div>
      )}

      {/* Last updated */}
      <p className="text-center text-sm text-gray-500 p-4">
        {t("lastUpdated")}
        <span suppressHydrationWarning>
          {currentTime
            ? currentTime.toLocaleString(isZh ? "zh-HK" : "en-US", {
                timeZone: "Asia/Hong_Kong",
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              })
            : t("loading")}
        </span>
      </p>

      {/* Sticky Mobile Bottom Vehicle Bar */}
      <nav
        aria-label={t("vehicleTypeSelection")}
        className="fixed bottom-0 inset-x-0 z-40 sm:hidden bg-white/95 dark:bg-[rgb(23,23,23)]/95 backdrop-blur border-t border-black/15 dark:border-white/20 px-1.5 py-1.5 grid grid-cols-5 gap-1"
      >
        {MOBILE_VEHICLE_TABS.map((item) => {
          const active = selectedVehicle === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSelectedVehicle(item.key)}
              className={`rounded-xl py-1.5 flex flex-col items-center justify-center gap-0.5 text-[13px] font-bold transition-colors ${
                active
                  ? "bg-primary text-white"
                  : "bg-neutral-100 dark:bg-zinc-800 text-neutral-800 dark:text-zinc-200"
              }`}
            >
              <span className="text-xl leading-none" aria-hidden="true">
                {item.icon}
              </span>
              <span className="leading-tight whitespace-nowrap">{isZh ? item.zhLabel : item.enLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────────

export default function Page({ texts, lang, localizedRoutes }: LocaleProps): JSX.Element {
  const t = createTranslateFunction(texts);
  const canonicalUrl =
    lang === "zh" ? "https://jaylydev.github.io/zh/hk-tunnels-tolls/" : "https://jaylydev.github.io/hk-tunnels-tolls/";
  const hreflang = getHreflang(lang, localizedRoutes, true);

  return (
    <>
      <Head>
        <title>{t("insiderPageTitle")}</title>
        <meta name="description" content={t("insiderPageDescription")} />
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={t("insiderPageTitle")} />
        <meta property="og:description" content={t("insiderPageDescription")} />
        <meta property="og:image" content="https://jaylydev.github.io/hk-tunnels-tolls/icon.png" />
        <meta property="og:locale" content={hreflang} />
        <meta name="apple-mobile-web-app-title" content={t("insiderAppTitle")} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta property="twitter:card" content="summary" />
      </Head>
      <StatsCollection />
      <SiteHeader t={t} icon="/hk-tunnels-tolls/icon.png" lang={lang} localizedRoutes={localizedRoutes} />
      <HeroUIProvider>
        <ThemeProvider>
          <HKTunnelsTollsInsiderApp t={t} lang={lang} />
        </ThemeProvider>
      </HeroUIProvider>
      <SiteFooter t={t} lang={lang} localizedRoutes={localizedRoutes} />
    </>
  );
}
