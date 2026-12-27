import React, { JSX, useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button, HeroUIProvider } from "@heroui/react";
import { ThemeProvider } from "next-themes";
import { SiteFooter, SiteHeader, StatsCollection } from "@/components/SiteFormat";
import {
  createTranslateFunction,
  getHreflang,
  LocaleProps,
  RouteLanguageInfo,
  TranslateFunction,
} from "@/locale/i18n";
import tollData from "../data/tolls.json";
import { AlertBadge, SingleTunnelVehicleTable, TunnelTable, VehicleSelector } from "../components";
import {
  buildPublicHolidaySet,
  getCurrentTollForTunnel,
  getHongKongDate,
  getNextTollChange,
  getTunnelInfo,
  isCkbFullOpen,
  isValidVehicle,
  JourneyReading,
  readingForExtraRoute,
  readingForRoute,
  TrafficStatus,
  useHongKongClock,
  useLiveTrafficData,
} from "../tollUtils";
import {
  getOgImageUrl,
  getTunnelPagePath,
  SITE_URL,
  TUNNEL_DETAIL_BY_SLUG,
  TunnelDetailConfig,
  VehicleTypeIdentifier,
} from "../tunnelData";
import {
  CompactTollCountdown,
  getInsiderHubPath,
  getInsiderTunnelPagePath,
  InsiderCctvGrid,
  MobileVehicleNav,
  TIME_OFFSETS,
  TrafficEtaBadge,
} from "./ui";

export interface InsiderTunnelDetailScreenProps extends LocaleProps {
  tunnelSlug: string;
}

interface TrafficDirectionItem {
  direction: string;
  reading: JourneyReading | null;
}

interface InsiderTunnelDetailBodyProps {
  config: TunnelDetailConfig;
  lang: string;
  localizedRoutes?: RouteLanguageInfo[];
  t: TranslateFunction;
}

function InsiderTunnelDetailBody({ config, lang, localizedRoutes, t }: InsiderTunnelDetailBodyProps): JSX.Element {
  const isZh = lang === "zh";
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleTypeIdentifier>("privateCar");
  const [tableVehicle, setTableVehicle] = useState<VehicleTypeIdentifier>("privateCar");
  const [offsetMinutes, setOffsetMinutes] = useState<number>(0);
  const [, startTransition] = useTransition();
  const [isClient, setIsClient] = useState<boolean>(false);

  const currentTime = useHongKongClock();
  const { journeyReadings, irnSpeeds } = useLiveTrafficData();
  const holidays = useMemo(() => buildPublicHolidaySet(), []);

  useEffect(() => {
    setIsClient(true);
    const searchParams = new URLSearchParams(window.location.search);
    const v = searchParams.get("vehicle") ?? window.localStorage.getItem("hk-tunnel-vehicle");
    if (v && isValidVehicle(v)) {
      setSelectedVehicle(v);
      setTableVehicle(v);
    }
  }, []);

  const handleSelectVehicle = useCallback((vehicle: VehicleTypeIdentifier) => {
    setSelectedVehicle(vehicle);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("hk-tunnel-vehicle", vehicle);
    }
    startTransition(() => {
      setTableVehicle(vehicle);
    });
  }, []);

  const effectiveTime = useMemo(
    () => (currentTime ? new Date(currentTime.getTime() + offsetMinutes * 60_000) : null),
    [currentTime, offsetMinutes],
  );

  const isPublicHoliday = useMemo(() => {
    if (!effectiveTime) return false;
    return holidays.has(getHongKongDate(effectiveTime).dateString);
  }, [effectiveTime, holidays]);

  const tollResult = useMemo(() => {
    if (config.isFree || !config.registryKey) {
      return { message: "$0" };
    }
    return getCurrentTollForTunnel(selectedVehicle, config.registryKey, effectiveTime, isPublicHoliday, isClient, t);
  }, [config.isFree, config.registryKey, selectedVehicle, effectiveTime, isPublicHoliday, isClient, t]);

  const nextChange = useMemo(() => {
    if (config.isFree || !config.registryKey || !isClient) return null;
    return getNextTollChange(selectedVehicle, config.registryKey, effectiveTime, isPublicHoliday, holidays);
  }, [config.isFree, config.registryKey, selectedVehicle, effectiveTime, isPublicHoliday, holidays, isClient]);

  const hasTimeVarying = Boolean(
    config.registryKey && "timeVaryingTolls" in tollData.tunnels[config.registryKey],
  );
  const showCountdownRow = hasTimeVarying && tollData.vehicleTypes[selectedVehicle].hasTimeVaryingToll;

  const directionItems: TrafficDirectionItem[] = useMemo(() => {
    if (config.registryKey) {
      const info = getTunnelInfo(config.registryKey);
      return info.journeyRoutes.map((route) => ({
        direction: route.direction,
        reading: readingForRoute(info, route, journeyReadings, irnSpeeds, currentTime),
      }));
    }
    if (config.extraRoutes) {
      return config.extraRoutes.map((route) => ({
        direction: route.direction,
        reading: readingForExtraRoute(config.lengthKm, route, journeyReadings, irnSpeeds),
      }));
    }
    return [];
  }, [config.registryKey, config.extraRoutes, config.lengthKm, journeyReadings, irnSpeeds, currentTime]);

  const insiderHubPath = getInsiderHubPath(lang);
  const officialPath = getTunnelPagePath(config.slug, lang);
  const shortName = isZh ? config.shortName.zh : config.shortName.en;
  const officialName = isZh ? config.officialName.zh : config.officialName.en;
  const siblingTunnels = config.siblingSlugs
    .map((slug) => TUNNEL_DETAIL_BY_SLUG[slug])
    .filter((item): item is TunnelDetailConfig => Boolean(item));

  const mainContent = (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 pb-4">
      <div className="mt-2 mb-2 px-2.5 py-1.5 rounded-md border bg-amber-50 dark:bg-amber-950 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-center text-xs sm:text-sm">
        <span className="font-bold">{t("insiderBanner.tag")}</span>
        {" · "}
        <a href={officialPath} className="underline">
          {t("insiderBanner.officialLink")}
        </a>
      </div>

      <nav aria-label="Breadcrumb" className="text-sm text-gray-600 dark:text-gray-300 mb-2 flex flex-wrap gap-1.5">
        <Link href={insiderHubPath}>{t("pageHeading")}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-medium text-gray-900 dark:text-white">
          {shortName}
        </span>
      </nav>

      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold my-3 text-center">
        {isZh ? config.h1.zh : config.h1.en}
      </h1>

      {hasTimeVarying && (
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
      )}

      {!config.isFree && (
        <div className="hidden sm:block">
          <VehicleSelector t={t} selectedVehicle={selectedVehicle} onSelectVehicle={handleSelectVehicle} />
        </div>
      )}

      <section className="card-base-min mb-4">
        <div className="flex gap-3 rounded-md px-1 py-1">
          <span
            className="w-1.5 self-stretch rounded-full shrink-0"
            style={{ backgroundColor: config.color }}
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="min-w-0">
                <h2 className="text-[1.5rem] sm:text-3xl font-bold leading-snug tracking-normal text-neutral-950 dark:text-white">
                  {officialName}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                    {isZh
                      ? `全長 ${config.lengthKm} 公里 · 限速 ${config.speedLimitKmh} km/h`
                      : `Length ${config.lengthKm} km · Speed limit ${config.speedLimitKmh} km/h`}
                  </span>
                  {config.isFree && (
                    <span className="inline-block rounded-md bg-green-200/80 dark:bg-green-900/80 text-green-950 dark:text-green-100 px-2 py-0.5 text-xs font-bold">
                      {isZh ? "免費" : "Free"}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-right text-[3.25rem] sm:text-6xl font-extrabold tabular-nums leading-none tracking-tight text-green-700 dark:text-green-400 shrink-0">
                {tollResult.message}
              </p>
            </div>

            {directionItems.length > 0 ? (
              <div className="flex flex-col gap-1.5 py-1">
                {directionItems.map(({ direction, reading }) => {
                  const status = reading ? reading.status : TrafficStatus.Unknown;
                  return (
                    <div key={direction} className="flex items-center justify-between gap-2">
                      <span className="text-[1.35rem] sm:text-xl font-bold leading-tight text-neutral-900 dark:text-neutral-100">
                        {t(`direction.${direction}`)}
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
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-300 py-1">
                {isZh
                  ? "請參考下方運輸署即時交通快拍鏡頭查看出入口車龍情況。"
                  : "Check the live Transport Department CCTV snapshots below for portal queues."}
              </p>
            )}

            {(tollResult.isTransitionTime ||
              (config.registryKey === "central_kowloon_bypass" && !isCkbFullOpen(currentTime))) && (
              <div className="text-left py-1 flex flex-wrap gap-1.5">
                {tollResult.isTransitionTime && (
                  <AlertBadge background="bg-amber-100 dark:bg-amber-900" text="text-amber-800 dark:text-amber-200">
                    {t("transitionPeriod")}
                  </AlertBadge>
                )}
                {config.registryKey === "central_kowloon_bypass" && !isCkbFullOpen(currentTime) && (
                  <AlertBadge background="bg-amber-100 dark:bg-amber-900" text="text-amber-800 dark:text-amber-200">
                    {t("ckbTollStartNotice")}
                  </AlertBadge>
                )}
              </div>
            )}

            {showCountdownRow && (
              <div className="min-h-[32px] pt-1.5 flex items-center">
                {isClient ? (
                  <CompactTollCountdown nextChange={nextChange} />
                ) : (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {isZh ? "載入即時轉價倒數..." : "Loading next toll change countdown..."}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <InsiderCctvGrid cameras={config.cameras} lang={lang} />

      {config.registryKey && hasTimeVarying && (
        <TunnelTable
          tunnelKey={config.registryKey}
          selectedVehicle={tableVehicle}
          lang={lang}
          t={t}
          showDetailLink={false}
        />
      )}

      {!config.isFree && (
        <SingleTunnelVehicleTable
          tunnelKey={config.registryKey}
          isFree={config.isFree}
          currentTime={currentTime}
          lang={lang}
          t={t}
        />
      )}

      <section className="card-base-min mb-4 hk-below-fold-section">
        <h2 className="text-xl md:text-lg font-semibold border-b pb-1 mb-3">
          {isZh ? "路線及行車資訊" : "Route and driving notes"}
        </h2>
        <dl className="space-y-2.5 text-sm sm:text-base">
          <div>
            <dt className="font-semibold">{isZh ? "連接道路" : "Connecting roads"}</dt>
            <dd className="text-gray-700 dark:text-gray-300">
              {isZh ? config.connectingRoads.zh : config.connectingRoads.en}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{isZh ? "繳費方式" : "Toll payment"}</dt>
            <dd className="text-gray-700 dark:text-gray-300">
              {isZh ? config.hkeTollNote.zh : config.hkeTollNote.en}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{isZh ? "替代路線" : "Alternative routes"}</dt>
            <dd className="text-gray-700 dark:text-gray-300">
              {isZh ? config.alternativeRoutes.zh : config.alternativeRoutes.en}
            </dd>
          </div>
        </dl>
      </section>

      <section className="card-base-min mb-4 hk-below-fold-section">
        <h2 className="text-xl md:text-lg font-semibold border-b pb-1 mb-3">
          {isZh ? "其他隧道" : "Other tunnels"}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={insiderHubPath}
            className="inline-block rounded-md border border-blue-500 px-3 py-1.5 text-sm font-semibold no-underline hover:bg-blue-50 dark:hover:bg-blue-950"
          >
            {isZh ? "← 返回全港隧道總覽" : "← All Hong Kong tunnels"}
          </Link>
          {siblingTunnels.map((sibling) => (
            <Link
              key={sibling.slug}
              href={getInsiderTunnelPagePath(sibling.slug, lang)}
              className="inline-block rounded-md border border-gray-300 dark:border-gray-600 px-3 py-1.5 text-sm font-medium no-underline hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {isZh ? sibling.shortName.zh : sibling.shortName.en}
            </Link>
          ))}
        </div>
      </section>

      <p className="text-center text-sm text-gray-500 p-4">
        {t("lastUpdated")}
        <span suppressHydrationWarning>
          {currentTime
            ? currentTime.toLocaleString("zh-HK", {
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
  );

  if (config.isFree) {
    return (
      <>
        <SiteHeader t={t} icon="/hk-tunnels-tolls/icon.png" lang={lang} localizedRoutes={localizedRoutes} />
        {mainContent}
        <SiteFooter t={t} lang={lang} localizedRoutes={localizedRoutes} />
      </>
    );
  }

  return (
    <div className="fixed inset-0 sm:static flex flex-col sm:block overflow-hidden sm:overflow-visible bg-[var(--background)]">
      <div
        id="insider-tunnel-scroll-container"
        className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain sm:overflow-visible [-webkit-overflow-scrolling:touch]"
      >
        <SiteHeader t={t} icon="/hk-tunnels-tolls/icon.png" lang={lang} localizedRoutes={localizedRoutes} />
        {mainContent}
        <SiteFooter t={t} lang={lang} localizedRoutes={localizedRoutes} />
      </div>
      <MobileVehicleNav
        selectedVehicle={selectedVehicle}
        onSelectVehicle={handleSelectVehicle}
        lang={lang}
        ariaLabel={t("vehicleTypeSelection")}
      />
    </div>
  );
}

export default function InsiderTunnelDetailScreen({
  texts,
  lang,
  localizedRoutes,
  tunnelSlug,
}: InsiderTunnelDetailScreenProps): JSX.Element {
  const t = createTranslateFunction(texts);
  const config = TUNNEL_DETAIL_BY_SLUG[tunnelSlug];
  const isZh = lang === "zh";
  const hreflang = getHreflang(lang, localizedRoutes, true);
  const canonicalUrl = `${SITE_URL}${getTunnelPagePath(tunnelSlug, lang)}`;
  const pageTitle = isZh ? `${config.seoTitle.zh}（測試版）` : `${config.seoTitle.en} (Beta)`;
  const pageDescription = isZh ? config.seoDescription.zh : config.seoDescription.en;

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={getOgImageUrl(lang)} />
        <meta property="og:locale" content={hreflang} />
        <meta name="apple-mobile-web-app-title" content={t("insiderAppTitle")} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="twitter:card" content="summary_large_image" />
        {!config.isFree && (
          <style key="insider-tunnel-detail-mobile-shell">{`
            @media (max-width: 639px) {
              html,
              body {
                height: 100%;
                min-height: 0 !important;
                overflow: hidden;
                overscroll-behavior: none;
              }
            }
          `}</style>
        )}
      </Head>
      <StatsCollection />
      <HeroUIProvider>
        <ThemeProvider>
          <InsiderTunnelDetailBody config={config} lang={lang} localizedRoutes={localizedRoutes} t={t} />
        </ThemeProvider>
      </HeroUIProvider>
    </>
  );
}
