import Head from "next/head";
import Link from "next/link";
import React, { JSX, useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Button, ButtonGroup, HeroUIProvider } from "@heroui/react";
import { ThemeProvider } from "next-themes";
import { StatsCollection, SiteFooter, SiteHeader } from "@/components/SiteFormat";
import { HorizontalBannerAdUnit, InArticleAdUnit } from "@/components/AdUnit";
import {
  createTranslateFunction,
  getHreflang,
  LocaleProps,
  RouteLanguageInfo,
  TranslateFunction,
} from "@/locale/i18n";
import registryInfo from "./data/registry.json";
import tollData from "./data/tolls.json";
import {
  AlertBadge,
  FaqSection,
  FixedTunnelsTable,
  FreeTunnelsTable,
  HreflangLinks,
  TunnelTable,
  VehicleSelector,
} from "./components";
import { CompactTollCountdown, MobileVehicleNav, TrafficEtaBadge } from "./ui";
import {
  buildPublicHolidaySet,
  Coordinates,
  getCurrentTollForTunnel,
  getHongKongDate,
  getNextTollChange,
  getTunnelInfo,
  isValidTunnel,
  isValidVehicle,
  JourneyReading,
  nearestEntranceIndex,
  nearestEntranceKm,
  NextTollChangeInfo,
  readingForRoute,
  resolveLocalizedString,
  SortMode,
  TrafficStatus,
  useHongKongClock,
  useLiveTrafficData,
} from "./tollUtils";
import { useVignetteHiding } from "./useVignetteHiding";
import {
  getHubPagePath,
  getLocalizedText,
  getOgImageUrl,
  getTunnelPagePath,
  GITHUB_REPO_URL,
  HKTunnelIdentifier,
  HUB_FAQ_ITEMS,
  isChineseLocale,
  SITE_URL,
  TUNNEL_SLUG_BY_REGISTRY_KEY,
  VehicleTypeIdentifier,
} from "./tunnelData";

interface TunnelGroup {
  labelId: string;
  category: string;
}

interface GroupedTunnel {
  key: HKTunnelIdentifier;
  distanceKm: number | null;
}

interface HarbourShortLabel {
  code: string;
  subtitle: string;
}

const TUNNEL_GROUPS: TunnelGroup[] = [
  { labelId: "group.harbour", category: "harbour" },
  { labelId: "group.other", category: "other" },
];

const EN_HARBOUR_SHORT_LABELS: Partial<Record<HKTunnelIdentifier, HarbourShortLabel>> = {
  whc: { code: "WHC", subtitle: "Western Harbour Crossing" },
  cht: { code: "CHT", subtitle: "Cross-Harbour Tunnel" },
  ehc: { code: "EHC", subtitle: "Eastern Harbour Crossing" },
};

const ZH_HANS_HARBOUR_SHORT_LABELS: Partial<Record<HKTunnelIdentifier, HarbourShortLabel>> = {
  whc: { code: "西隧", subtitle: "西区海底隧道" },
  cht: { code: "红隧", subtitle: "红磡海底隧道" },
  ehc: { code: "东隧", subtitle: "东区海底隧道" },
};

const COORDS_STORAGE_KEY = "hk-tunnel-coords";

function readStoredCoords(): Coordinates | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(COORDS_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Coordinates>;
    if (typeof parsed.lat === "number" && typeof parsed.lng === "number") {
      return { lat: parsed.lat, lng: parsed.lng };
    }
  } catch {
    return null;
  }
  return null;
}

function storeCoords(coords: Coordinates): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(COORDS_STORAGE_KEY, JSON.stringify(coords));
  }
}

interface TrafficRowsProps {
  tunnelKey: HKTunnelIdentifier;
  journeyReadings: Record<string, JourneyReading> | null;
  irnSpeeds: Record<string, number> | null;
  currentDate: Date | null;
  sortMode: SortMode;
  userCoords: Coordinates | null;
  lang: string;
  t: TranslateFunction;
}

const TrafficRows = React.memo(function TrafficRows({
  tunnelKey,
  journeyReadings,
  irnSpeeds,
  currentDate,
  sortMode,
  userCoords,
  lang,
  t,
}: TrafficRowsProps): JSX.Element | null {
  const tunnel = getTunnelInfo(tunnelKey);
  const routes = tunnel.journeyRoutes;

  // Hook must run unconditionally (before any early return) to keep hook order stable.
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

  const rows = activeRoutes.map((route) => ({
    route,
    reading: readingForRoute(tunnel, route, journeyReadings, irnSpeeds, currentDate),
  }));

  const isZh = isChineseLocale(lang);

  return (
    <div className="flex flex-col gap-1.5 min-[420px]:gap-2 py-1 min-[420px]:py-1.5">
      {rows.map(({ route, reading }) => {
        const status = reading ? reading.status : TrafficStatus.Unknown;
        return (
          <div key={route.direction} className="flex items-center justify-between gap-2">
            <span
              className={`${
                isZh ? "text-[1.35rem] min-[420px]:text-[1.5rem]" : "text-[1.125rem] min-[420px]:text-[1.25rem]"
              } sm:text-xl font-bold leading-tight text-neutral-900 dark:text-neutral-100`}
            >
              {t(`direction.${route.direction}`)}
            </span>
            <TrafficEtaBadge
              status={status}
              minutes={reading ? reading.minutes : null}
              lang={lang}
              isLoading={!reading}
            />
          </div>
        );
      })}
    </div>
  );
});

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
  lang: string;
  t: TranslateFunction;
}

const HKTollCard = React.memo(function HKTollCard(props: TollCardProps): JSX.Element {
  const { tunnelKey, nextChange, vehicle, currentDate, isPublicHoliday, isClient } = props;
  const { journeyReadings, irnSpeeds, sortMode, userCoords, lang, t } = props;
  const tollResult = getCurrentTollForTunnel(vehicle, tunnelKey, currentDate, isPublicHoliday, isClient, t);
  const tunnel = getTunnelInfo(tunnelKey);
  const slug = TUNNEL_SLUG_BY_REGISTRY_KEY[tunnelKey];
  const detailPath = getTunnelPagePath(slug, lang);
  const isZh = isChineseLocale(lang);
  const shortLabel =
    lang === "zh-hans"
      ? ZH_HANS_HARBOUR_SHORT_LABELS[tunnelKey]
      : !isZh
        ? EN_HARBOUR_SHORT_LABELS[tunnelKey]
        : undefined;
  const displayName = shortLabel ? shortLabel.code : resolveLocalizedString(tunnel.name, t);
  const isHarbour = tunnel.category === "harbour";

  return (
    <div
      id={slug}
      className="border-b border-black/10 dark:border-white/15 pb-3 min-[420px]:pb-4 last:border-b-0 last:pb-0.5"
    >
      <div className="group relative flex gap-3 min-[420px]:gap-3.5 rounded-md pl-0 pr-1.5 min-[420px]:pr-2 py-1.5 min-[420px]:py-2 transition-colors hover:bg-black/5 dark:hover:bg-white/5">
        <span
          className="w-1.5 self-stretch rounded-full shrink-0"
          style={{ backgroundColor: tunnel.color }}
          aria-hidden="true"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-1.5 min-[420px]:mb-2">
            <div className="min-w-0">
              <Link
                href={detailPath}
                className={`block font-bold leading-tight tracking-normal text-neutral-950 dark:text-white no-underline hover:no-underline group-hover:text-blue-700 dark:group-hover:text-blue-400 after:content-[''] after:absolute after:inset-0 ${
                  isHarbour || isZh
                    ? "text-[2rem] min-[420px]:text-[2.35rem] sm:text-4xl"
                    : "text-[1.65rem] min-[420px]:text-[1.9rem] sm:text-3xl"
                }`}
              >
                {displayName}
              </Link>
              {shortLabel && (
                <span className="block text-xs min-[420px]:text-sm font-semibold text-neutral-500 dark:text-neutral-400 leading-tight mt-0.5">
                  {shortLabel.subtitle}
                </span>
              )}
            </div>
            <p className="text-right text-[3.25rem] min-[420px]:text-[3.75rem] sm:text-6xl font-extrabold tabular-nums leading-none tracking-tight text-green-700 dark:text-green-400 shrink-0">
              {tollResult.message}
            </p>
          </div>
          <TrafficRows
            tunnelKey={tunnelKey}
            journeyReadings={journeyReadings}
            irnSpeeds={irnSpeeds}
            currentDate={currentDate}
            sortMode={sortMode}
            userCoords={userCoords}
            lang={lang}
            t={t}
          />
          {tollResult.isTransitionTime && (
            <div className="text-left py-1">
              <AlertBadge
                background="bg-red-100 dark:bg-red-950/80 border border-red-300 dark:border-red-500/40"
                text="text-red-700 dark:text-red-400"
              >
                {t("period.transition")}
              </AlertBadge>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 pt-1.5 min-[420px]:pt-2.5">
            <div className="min-w-0">
              <CompactTollCountdown nextChange={nextChange} />
            </div>
            <span className="text-lg min-[420px]:text-[1.2rem] font-bold text-blue-700 dark:text-blue-400 group-hover:underline whitespace-nowrap shrink-0">
              {lang === "zh-hans" ? "实时路况 →" : isZh ? "即時路況 →" : "Live Traffic →"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
});

interface HKTunnelsTollsAboutProps {
  aboutHtml: string;
}

const HKTunnelsTollsAbout = React.memo(function HKTunnelsTollsAbout({
  aboutHtml,
}: HKTunnelsTollsAboutProps): JSX.Element {
  return (
    <div
      className="markdown-body hk-below-fold-section"
      dangerouslySetInnerHTML={{ __html: aboutHtml }}
    />
  );
});

interface IosHomeScreenGuideProps {
  iosGuideHtml: string;
}

const IosHomeScreenGuide = React.memo(function IosHomeScreenGuide({
  iosGuideHtml,
}: IosHomeScreenGuideProps): JSX.Element {
  return (
    <div
      className="markdown-body hk-below-fold-section"
      dangerouslySetInnerHTML={{ __html: iosGuideHtml }}
    />
  );
});

interface IosShareButtonProps {
  t: TranslateFunction;
}

function IosShareButton({ t }: IosShareButtonProps): JSX.Element {
  return (
    <a href="#ios-app-guide">
      <div className="mx-1 mb-4 p-2 rounded-md border bg-blue-50 border-blue-100 text-blue-800 font-bold text-lg text-center">
        <img
          src="/hk-tunnels-tolls/assets/ios-share-button.png"
          alt="iOS Share Button"
          width={24}
          height={24}
          className="h-6 inline-block mr-2"
        />
        <span>{t("iosAppGuide.title")}</span>
      </div>
    </a>
  );
}

interface HKTunnelsTollsAppProps {
  t: TranslateFunction;
  lang: string;
  localizedRoutes?: RouteLanguageInfo[];
  isAppleDevice?: boolean;
  isPWA?: boolean;
  aboutHtml: string;
  iosGuideHtml: string;
}

function HKTunnelsTollsApp({
  t,
  lang,
  localizedRoutes,
  isAppleDevice = false,
  isPWA = false,
  aboutHtml,
  iosGuideHtml,
}: HKTunnelsTollsAppProps): JSX.Element {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleTypeIdentifier>("privateCar");
  const [tableVehicle, setTableVehicle] = useState<VehicleTypeIdentifier>("privateCar");
  const [sortMode, setSortMode] = useState<SortMode>(SortMode.Default);
  const [activeSortButton, setActiveSortButton] = useState<SortMode>(SortMode.Default);
  const [, startTransition] = useTransition();
  useVignetteHiding();

  const [isClient, setIsClient] = useState<boolean>(false);
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);

  const currentTime = useHongKongClock();
  const { journeyReadings, irnSpeeds } = useLiveTrafficData();
  const holidays = useMemo(() => buildPublicHolidaySet(), []);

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
          setActiveSortButton(SortMode.Nearest);
          startTransition(() => setSortMode(SortMode.Nearest));
          setIsLoadingLocation(false);
        }
      },
      () => {
        if (awaitingFirstFixRef.current) {
          awaitingFirstFixRef.current = false;
          setActiveSortButton(SortMode.Default);
          startTransition(() => setSortMode(SortMode.Default));
          setIsLoadingLocation(false);
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 30000 },
    );
  }, [stopLocationWatch]);

  useEffect(() => {
    setIsClient(true);
    const searchParams = new URLSearchParams(window.location.search);
    const v = searchParams.get("vehicle") ?? window.localStorage.getItem("hk-tunnel-vehicle");
    if (v && isValidVehicle(v)) {
      setSelectedVehicle(v);
      setTableVehicle(v);
    }
  }, []);

  useEffect(() => {
    if (window.localStorage.getItem("hk-tunnel-sort") !== "nearest") return;
    const cached = readStoredCoords();
    if (!cached) return;
    setUserCoords(cached);
    setActiveSortButton(SortMode.Nearest);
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

  const handleSelectVehicle = useCallback((vehicle: VehicleTypeIdentifier) => {
    setSelectedVehicle(vehicle);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("hk-tunnel-vehicle", vehicle);
    }
    startTransition(() => {
      setTableVehicle(vehicle);
    });
  }, []);

  const handleDefaultSort = useCallback(() => {
    setActiveSortButton(SortMode.Default);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("hk-tunnel-sort", "default");
    }
    startTransition(() => {
      setSortMode(SortMode.Default);
    });
  }, []);

  const requestNearestSort = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("hk-tunnel-sort", "nearest");
    }
    if (userCoords) {
      setActiveSortButton(SortMode.Nearest);
      startTransition(() => {
        setSortMode(SortMode.Nearest);
      });
      startLocationWatch();
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    setIsLoadingLocation(true);
    awaitingFirstFixRef.current = true;
    startLocationWatch();
  }, [userCoords, startLocationWatch]);

  const isPublicHoliday = useMemo(() => {
    if (!currentTime) return false;
    return holidays.has(getHongKongDate(currentTime).dateString);
  }, [currentTime, holidays]);

  const groupedTunnels = useMemo(() => {
    const sortByDistance = sortMode === SortMode.Nearest && userCoords !== null;
    return TUNNEL_GROUPS.map((group) => {
      const tunnels: GroupedTunnel[] = Object.keys(registryInfo.tunnels)
        .filter((key): key is HKTunnelIdentifier => isValidTunnel(key) && registryInfo.tunnels[key].category === group.category)
        .map((key) => ({
          key,
          distanceKm: sortByDistance && userCoords ? nearestEntranceKm(registryInfo.tunnels[key].entrances, userCoords) : null,
        }));
      if (sortByDistance) {
        tunnels.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
      }
      return { ...group, tunnels };
    });
  }, [sortMode, userCoords]);

  const timeVaryingTunnelKeys = useMemo(
    () =>
      Object.keys(tollData.tunnels).filter(
        (key): key is HKTunnelIdentifier => isValidTunnel(key) && "timeVaryingTolls" in tollData.tunnels[key],
      ),
    [],
  );

  const isZh = isChineseLocale(lang);

  return (
    <>
      <div
        id="hk-tunnels-scroll-container"
        className="fixed inset-0 z-10 sm:static sm:z-auto min-h-0 sm:min-h-screen overflow-y-auto overscroll-y-contain sm:overflow-visible [-webkit-overflow-scrolling:touch] bg-[var(--background)] pb-[calc(8.5rem+env(safe-area-inset-bottom)+var(--hk-anchor-offset,0px))] sm:pb-0"
      >
        <SiteHeader t={t} icon="/hk-tunnels-tolls/icon.png" lang={lang} localizedRoutes={localizedRoutes} />
        <div className="max-w-4xl mx-auto px-3 min-[420px]:px-4 pb-4">
          {/* Compact Header + Sort Controls */}
          <div className="flex items-center justify-between gap-2 my-2 min-[420px]:my-3">
            <h1 className="text-xl min-[420px]:text-2xl sm:text-3xl font-bold leading-tight truncate">
              <span className="sm:hidden">{t("appTitle")}</span>
              <span className="hidden sm:inline">{t("pageHeading")}</span>
            </h1>
            <ButtonGroup size="sm" className="shrink-0">
              <Button
                color={activeSortButton === SortMode.Default ? "primary" : "default"}
                onPress={handleDefaultSort}
                className="text-sm min-[420px]:text-base font-bold"
              >
                {t("sortDefault")}
              </Button>
              <Button
                color={activeSortButton === SortMode.Nearest || isLoadingLocation ? "primary" : "default"}
                className={`text-sm min-[420px]:text-base font-bold ${userCoords || isLoadingLocation ? "" : "hk-tunnel-glow"}`}
                onPress={requestNearestSort}
                isLoading={isLoadingLocation}
              >
                {isZh ? "最近" : "Near"}
              </Button>
            </ButtonGroup>
          </div>

          {currentTime !== null && isAppleDevice && !isPWA && <IosShareButton t={t} />}

          {/* Horizontal Responsive Banner below Title */}
          <HorizontalBannerAdUnit />

          {/* Desktop Vehicle Selector */}
          <div className="hidden sm:block">
            <VehicleSelector t={t} selectedVehicle={selectedVehicle} onSelectVehicle={handleSelectVehicle} />
          </div>

          {/* Current Toll Display (Harbour Tunnels -> In-Article Ad -> Other Tunnels) */}
          <div className="space-y-4">
            {groupedTunnels.map((group, groupIndex) => {
              const tunnels = group.tunnels;
              if (tunnels.length === 0) return null;
              return (
                <div key={group.category}>
                  {/* Stable id so the card can be listed as an Auto ads "excluded area" in AdSense */}
                  <div className="card-base-min min-[420px]:!p-3.5 sm:!p-4" id={`tunnels-${group.category}`}>
                    <div className="border-b border-black/15 dark:border-white/20 pb-1.5 mb-2 min-[420px]:mb-3">
                      <span className="text-xl min-[420px]:text-[1.35rem] md:text-lg font-bold">
                        {t(group.labelId)}
                      </span>
                    </div>
                    <div className="space-y-2 min-[420px]:space-y-3">
                      {tunnels.map(({ key }) => (
                        <HKTollCard
                          key={key}
                          tunnelKey={key}
                          nextChange={
                            isClient ? getNextTollChange(selectedVehicle, key, currentTime, isPublicHoliday, holidays) : null
                          }
                          vehicle={selectedVehicle}
                          currentDate={currentTime}
                          isPublicHoliday={isPublicHoliday}
                          isClient={isClient}
                          journeyReadings={journeyReadings}
                          irnSpeeds={irnSpeeds}
                          sortMode={sortMode}
                          userCoords={userCoords}
                          lang={lang}
                          t={t}
                        />
                      ))}
                    </div>
                  </div>
                  {groupIndex === 0 && <InArticleAdUnit />}
                </div>
              );
            })}
          </div>

          {/* Individual Tunnel Tables */}
          <div className="mt-4">
            {timeVaryingTunnelKeys.map((key) => (
              <TunnelTable key={key} tunnelKey={key} selectedVehicle={tableVehicle} lang={lang} t={t} />
            ))}
            <FixedTunnelsTable t={t} lang={lang} />
            <FreeTunnelsTable lang={lang} />
            <FaqSection lang={lang} />

            {/* About, Notes and Links */}
            <div>
              {isAppleDevice && !isPWA && <IosHomeScreenGuide iosGuideHtml={iosGuideHtml} />}
              <HKTunnelsTollsAbout aboutHtml={aboutHtml} />
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-sm min-[420px]:text-base text-gray-500 p-4">
            {t("lastUpdated")}
            <span suppressHydrationWarning>
              {currentTime
                ? currentTime.toLocaleString(lang === "zh-hans" ? "zh-CN" : isZh ? "zh-HK" : "en-US", {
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
        </div>
        <SiteFooter t={t} lang={lang} localizedRoutes={localizedRoutes} />
      </div>

      {/* Floating Mobile Bottom Vehicle Bar */}
      <MobileVehicleNav
        selectedVehicle={selectedVehicle}
        onSelectVehicle={handleSelectVehicle}
        lang={lang}
        ariaLabel={t("vehicleTypeSelection")}
      />
    </>
  );
}

export interface HKTunnelsTollsScreenProps extends LocaleProps {
  aboutHtml: string;
  iosGuideHtml: string;
}

interface LegacyNavigator extends Navigator {
  standalone?: boolean;
}

interface LegacyWindow extends Window {
  opera?: string;
}

export default function Page({
  texts,
  lang,
  localizedRoutes,
  aboutHtml,
  iosGuideHtml,
}: HKTunnelsTollsScreenProps): JSX.Element {
  const t = createTranslateFunction(texts);
  const isZh = isChineseLocale(lang);
  const isZhHans = lang === "zh-hans";
  const hreflang = getHreflang(lang, localizedRoutes, true);
  const enPath = getHubPagePath("en");
  const zhPath = getHubPagePath("zh");
  const zhHansPath = getHubPagePath("zh-hans");
  const canonicalUrl = `${SITE_URL}${getHubPagePath(lang)}`;

  const sameAsLinks = [GITHUB_REPO_URL];

  const featureList = isZhHans
    ? [
        "三条过海隧道（西区海底隧道、红磡海底隧道、东区海底隧道）不同时段不同收费实时计算",
        "大榄隧道分时段收费及下次调价倒计时提示",
        "运输署实时过海行车时间及车龙状态",
        "全港 10 条收费隧道及 8 条免费政府隧道完整收费时间表",
      ]
    : isZh
      ? [
          "三隧分流（西區海底隧道、紅磡海底隧道、東區海底隧道）不同時段不同收費即時計算",
          "大欖隧道分時段收費及下次轉價倒數提示",
          "運輸署實時過海行車時間及車龍狀態",
          "全港 10 條收費隧道及 8 條免費政府隧道完整收費時間表",
        ]
      : [
          "Live time-varying toll calculator for WHC, CHT, EHC, and Tai Lam Tunnel",
          "Next toll rate change countdown indicator",
          "Real-time Transport Department XML journey times and traffic status",
          "Complete schedules for all 10 tolled tunnels and 8 free government tunnels",
        ];

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("pageHeading"),
    description: t("pageDescription"),
    url: canonicalUrl,
    inLanguage: isZhHans ? "zh-CN" : isZh ? "zh-HK" : "en",
    image: getOgImageUrl(lang),
    isAccessibleForFree: true,
    applicationCategory: "TravelApplication",
    operatingSystem: "All",
    author: {
      "@type": "Person",
      name: "Jayly",
      url: SITE_URL,
    },
    featureList,
    sameAs: sameAsLinks,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "HKD",
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("header.home"),
        item: `${SITE_URL}${isZhHans ? "/zh-hans/" : isZh ? "/zh/" : "/"}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("pageHeading"),
        item: canonicalUrl,
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HUB_FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: getLocalizedText(item.question, lang),
      acceptedAnswer: {
        "@type": "Answer",
        text: getLocalizedText(item.answer, lang),
      },
    })),
  };

  const [isAppleDevice, setIsAppleDevice] = useState<boolean>(false);
  const [isPWA, setIsPWA] = useState<boolean>(false);

  useEffect(() => {
    const win = window as LegacyWindow;
    const nav = navigator as LegacyNavigator;
    const userAgent = nav.userAgent || nav.vendor || win.opera || "";
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !("MSStream" in window);
    const isMac = /Mac/.test(userAgent);
    setIsAppleDevice(isIOS || isMac);
    setIsPWA(Boolean(nav.standalone));
  }, []);

  return (
    <>
      <Head>
        <title>{t("pageTitle")}</title>
        <meta name="description" content={t("pageDescription")} />
        <link rel="canonical" href={canonicalUrl} />
        <HreflangLinks enPath={enPath} zhPath={zhPath} zhHansPath={zhHansPath} />
        <meta property="og:title" content={t("pageTitle")} />
        <meta property="og:description" content={t("pageDescription")} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content="JaylyMC" />
        <meta property="og:image" content={getOgImageUrl(lang)} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content={hreflang} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={t("pageTitle")} />
        <meta name="twitter:description" content={t("pageDescription")} />
        <meta name="twitter:image" content={getOgImageUrl(lang)} />
        <link rel="manifest" href={t("pwa.url")} crossOrigin="use-credentials" />
        <meta name="apple-mobile-web-app-title" content={t("appTitle")} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <style key="hk-tunnels-mobile-shell">{`
          @media (max-width: 639px) {
            html,
            body {
              height: 100%;
              height: 100dvh;
              min-height: 0 !important;
              overflow: hidden;
              overscroll-behavior: none;
            }
          }
        `}</style>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema).replace(/</g, "\\u003c") }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }}
        />
      </Head>
      <StatsCollection collapseBottomAnchor />
      <HeroUIProvider>
        <ThemeProvider>
          <HKTunnelsTollsApp
            t={t}
            lang={lang}
            localizedRoutes={localizedRoutes}
            isAppleDevice={isAppleDevice}
            isPWA={isPWA}
            aboutHtml={aboutHtml}
            iosGuideHtml={iosGuideHtml}
          />
        </ThemeProvider>
      </HeroUIProvider>
    </>
  );
}
