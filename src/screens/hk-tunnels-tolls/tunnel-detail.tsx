import React, { JSX, useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Head from "next/head";
import Link from "next/link";
import { HeroUIProvider } from "@heroui/react";
import { ThemeProvider } from "next-themes";
import { SiteFooter, SiteHeader, StatsCollection } from "@/components/SiteFormat";
import {
  createTranslateFunction,
  getHreflang,
  LocaleProps,
  RouteLanguageInfo,
  TranslateFunction,
} from "@/locale/i18n";
import tollData from "./data/tolls.json";
import {
  AlertBadge,
  HreflangLinks,
  SingleTunnelVehicleTable,
  TunnelCctvGrid,
  TunnelTable,
  VehicleSelector,
} from "./components";
import { CompactTollCountdown, MobileVehicleNav, TrafficEtaBadge } from "./ui";
import {
  buildPublicHolidaySet,
  getCurrentTollForTunnel,
  getHongKongDate,
  getNextTollChange,
  getTunnelInfo,
  isValidVehicle,
  JourneyReading,
  readingForExtraRoute,
  readingForRoute,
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
  isChineseLocale,
  SITE_URL,
  TUNNEL_DETAIL_BY_SLUG,
  TunnelDetailConfig,
  VehicleTypeIdentifier,
} from "./tunnelData";

export interface TunnelDetailScreenProps extends LocaleProps {
  tunnelSlug: string;
}

interface TrafficDirectionItem {
  direction: string;
  reading: JourneyReading | null;
}

interface TunnelDetailBodyProps {
  config: TunnelDetailConfig;
  lang: string;
  localizedRoutes?: RouteLanguageInfo[];
  t: TranslateFunction;
}

function TunnelDetailBody({ config, lang, localizedRoutes, t }: TunnelDetailBodyProps): JSX.Element {
  const isZh = isChineseLocale(lang);
  const isZhHans = lang === "zh-hans";
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleTypeIdentifier>("privateCar");
  const [tableVehicle, setTableVehicle] = useState<VehicleTypeIdentifier>("privateCar");
  const [, startTransition] = useTransition();
  const [isClient, setIsClient] = useState<boolean>(false);
  useVignetteHiding();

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

  const isPublicHoliday = useMemo(() => {
    if (!currentTime) return false;
    return holidays.has(getHongKongDate(currentTime).dateString);
  }, [currentTime, holidays]);

  const tollResult = useMemo(() => {
    if (config.isFree || !config.registryKey) {
      return { message: "$0" };
    }
    return getCurrentTollForTunnel(selectedVehicle, config.registryKey, currentTime, isPublicHoliday, isClient, t);
  }, [config.isFree, config.registryKey, selectedVehicle, currentTime, isPublicHoliday, isClient, t]);

  const nextChange = useMemo(() => {
    if (config.isFree || !config.registryKey || !isClient) return null;
    return getNextTollChange(selectedVehicle, config.registryKey, currentTime, isPublicHoliday, holidays);
  }, [config.isFree, config.registryKey, selectedVehicle, currentTime, isPublicHoliday, holidays, isClient]);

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

  const hubPath = getHubPagePath(lang);
  const officialName = getLocalizedText(config.officialName, lang);
  const siblingTunnels = config.siblingSlugs
    .map((slug) => TUNNEL_DETAIL_BY_SLUG[slug])
    .filter((item): item is TunnelDetailConfig => Boolean(item));

  const mainContent = (
    <div className="max-w-4xl mx-auto px-3 min-[420px]:px-4 pb-4">
      <nav aria-label="Breadcrumb" className="my-2">
        <Link
          href={hubPath}
          className="inline-flex items-center gap-1.5 rounded-xl border border-black/15 dark:border-white/20 bg-neutral-100 dark:bg-zinc-800 hover:bg-neutral-200 dark:hover:bg-zinc-700 px-3.5 py-2 min-h-[44px] text-base min-[420px]:text-lg font-bold text-neutral-900 dark:text-white no-underline hover:no-underline transition-colors"
        >
          <svg
            className="fill-none w-5 h-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span>{isZh ? "返回全港隧道" : "Back to All Tunnels"}</span>
        </Link>
      </nav>

      <h1 className="text-2xl min-[420px]:text-[1.75rem] sm:text-3xl md:text-4xl font-bold my-3 text-center">
        {getLocalizedText(config.h1, lang)}
      </h1>

      {!config.isFree && (
        <div className="hidden sm:block">
          <VehicleSelector t={t} selectedVehicle={selectedVehicle} onSelectVehicle={handleSelectVehicle} />
        </div>
      )}

      <section className="card-base-min min-[420px]:!p-3.5 sm:!p-4 mb-4">
        <div className="flex gap-3 min-[420px]:gap-3.5 rounded-md pl-0 pr-1 min-[420px]:pr-2 py-1 min-[420px]:py-2">
          <span
            className="w-1.5 self-stretch rounded-full shrink-0"
            style={{ backgroundColor: config.color }}
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="min-w-0">
                <h2 className="text-[1.5rem] min-[420px]:text-[1.75rem] sm:text-3xl font-bold leading-snug tracking-normal text-neutral-950 dark:text-white">
                  {officialName}
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="text-xs min-[420px]:text-sm sm:text-sm text-gray-600 dark:text-gray-300">
                    {isZhHans
                      ? `全长 ${config.lengthKm} 公里 · 限速 ${config.speedLimitKmh} km/h`
                      : isZh
                        ? `全長 ${config.lengthKm} 公里 · 限速 ${config.speedLimitKmh} km/h`
                        : `Length ${config.lengthKm} km · Speed limit ${config.speedLimitKmh} km/h`}
                  </span>
                  {config.isFree && (
                    <span className="inline-block rounded-md bg-green-200/80 dark:bg-green-900/80 text-green-950 dark:text-green-100 px-2 py-0.5 text-xs font-bold">
                      {isZhHans ? "免费" : isZh ? "免費" : "Free"}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-right text-[3.25rem] min-[420px]:text-[3.75rem] sm:text-6xl font-extrabold tabular-nums leading-none tracking-tight text-green-700 dark:text-green-400 shrink-0">
                {tollResult.message}
              </p>
            </div>

            {directionItems.length > 0 ? (
              <div className="flex flex-col gap-1.5 min-[420px]:gap-2 py-1 min-[420px]:py-1.5">
                {directionItems.map(({ direction, reading }) => {
                  const status = reading ? reading.status : TrafficStatus.Unknown;
                  return (
                    <div key={direction} className="flex items-center justify-between gap-2">
                      <span
                        className={`${
                          isZh ? "text-[1.35rem] min-[420px]:text-[1.5rem]" : "text-[1.125rem] min-[420px]:text-[1.25rem]"
                        } sm:text-xl font-bold leading-tight text-neutral-900 dark:text-neutral-100`}
                      >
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
                {isZhHans
                  ? "请参考下方运输署实时交通快拍镜头查看出入口车龙情况。"
                  : isZh
                    ? "請參考下方運輸署即時交通快拍鏡頭查看出入口車龍情況。"
                    : "Check the live Transport Department CCTV snapshots below for portal queues."}
              </p>
            )}

            {tollResult.isTransitionTime && (
              <div className="text-left py-1 flex flex-wrap gap-1.5">
                <AlertBadge
                  background="bg-red-100 dark:bg-red-950/80 border border-red-300 dark:border-red-500/40"
                  text="text-red-700 dark:text-red-400"
                >
                  {t("period.transition")}
                </AlertBadge>
              </div>
            )}

            {showCountdownRow && (
              <div className="min-h-[32px] pt-1.5 flex items-center">
                {isClient ? (
                  <CompactTollCountdown nextChange={nextChange} />
                ) : (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {isZhHans
                      ? "加载实时调价倒计时..."
                      : isZh
                        ? "載入即時轉價倒數..."
                        : "Loading next toll change countdown..."}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <TunnelCctvGrid cameras={config.cameras} lang={lang} />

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
          lang={lang}
          t={t}
        />
      )}

      <section className="card-base-min min-[420px]:!p-3.5 sm:!p-4 mb-4 hk-below-fold-section">
        <h2 className="text-xl md:text-lg font-semibold border-b pb-1 mb-3">
          {isZhHans ? "路线及行车信息" : isZh ? "路線及行車資訊" : "Route and driving notes"}
        </h2>
        <dl className="space-y-2.5 text-sm min-[420px]:text-base sm:text-base">
          <div>
            <dt className="font-semibold">{isZhHans ? "连接道路" : isZh ? "連接道路" : "Connecting roads"}</dt>
            <dd className="text-gray-700 dark:text-gray-300">{getLocalizedText(config.connectingRoads, lang)}</dd>
          </div>
          <div>
            <dt className="font-semibold">{isZhHans ? "缴费方式" : isZh ? "繳費方式" : "Toll payment"}</dt>
            <dd className="text-gray-700 dark:text-gray-300">{getLocalizedText(config.hkeTollNote, lang)}</dd>
          </div>
          <div>
            <dt className="font-semibold">{isZhHans ? "替代路线" : isZh ? "替代路線" : "Alternative routes"}</dt>
            <dd className="text-gray-700 dark:text-gray-300">{getLocalizedText(config.alternativeRoutes, lang)}</dd>
          </div>
        </dl>
      </section>

      <section className="card-base-min min-[420px]:!p-3.5 sm:!p-4 mb-4 hk-below-fold-section">
        <h2 className="text-xl md:text-lg font-semibold border-b pb-1 mb-3">
          {isZh ? "其他隧道" : "Other tunnels"}
        </h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href={hubPath}
            className="inline-block rounded-md border border-blue-500 px-3 py-1.5 text-sm min-[420px]:text-base font-semibold no-underline hover:bg-blue-50 dark:hover:bg-blue-950"
          >
            {isZhHans ? "← 返回全港隧道总览" : isZh ? "← 返回全港隧道總覽" : "← All Hong Kong tunnels"}
          </Link>
          {siblingTunnels.map((sibling) => (
            <Link
              key={sibling.slug}
              href={getTunnelPagePath(sibling.slug, lang)}
              className="inline-block rounded-md border border-gray-300 dark:border-gray-600 px-3 py-1.5 text-sm min-[420px]:text-base font-medium no-underline hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {getLocalizedText(sibling.shortName, lang)}
            </Link>
          ))}
        </div>
      </section>

      <p className="text-center text-sm text-gray-500 p-4">
        {t("lastUpdated")}
        <span suppressHydrationWarning>
          {currentTime
            ? currentTime.toLocaleString(isZhHans ? "zh-CN" : isZh ? "zh-HK" : "en-US", {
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
    <>
      <div
        id="hk-tunnel-scroll-container"
        className="fixed inset-0 z-10 sm:static sm:z-auto min-h-0 sm:min-h-screen overflow-y-auto overscroll-y-contain sm:overflow-visible [-webkit-overflow-scrolling:touch] bg-[var(--background)] pb-[calc(8.5rem+env(safe-area-inset-bottom)+var(--hk-anchor-offset,0px))] sm:pb-0"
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
    </>
  );
}

export default function TunnelDetailScreen({
  texts,
  lang,
  localizedRoutes,
  tunnelSlug,
}: TunnelDetailScreenProps): JSX.Element {
  const t = createTranslateFunction(texts);
  const config = TUNNEL_DETAIL_BY_SLUG[tunnelSlug];
  const isZh = isChineseLocale(lang);
  const isZhHans = lang === "zh-hans";
  const hreflang = getHreflang(lang, localizedRoutes, true);
  const enPath = getTunnelPagePath(tunnelSlug, "en");
  const zhPath = getTunnelPagePath(tunnelSlug, "zh");
  const zhHansPath = getTunnelPagePath(tunnelSlug, "zh-hans");
  const canonicalUrl = `${SITE_URL}${getTunnelPagePath(tunnelSlug, lang)}`;

  const pageTitle = getLocalizedText(config.seoTitle, lang);
  const pageDescription = getLocalizedText(config.seoDescription, lang);
  const shortName = getLocalizedText(config.shortName, lang);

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
        item: `${SITE_URL}${getHubPagePath(lang)}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: shortName,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <HreflangLinks enPath={enPath} zhPath={zhPath} zhHansPath={zhHansPath} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:site_name" content="JaylyMC" />
        <meta property="og:image" content={getOgImageUrl(lang)} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content={hreflang} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={getOgImageUrl(lang)} />
        <link rel="manifest" href={t("pwa.url")} crossOrigin="use-credentials" />
        <meta name="apple-mobile-web-app-title" content={t("appTitle")} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        {!config.isFree && (
          <style key="hk-tunnel-detail-mobile-shell">{`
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
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }}
        />
      </Head>
      <StatsCollection collapseBottomAnchor />
      <HeroUIProvider>
        <ThemeProvider>
          <TunnelDetailBody config={config} lang={lang} localizedRoutes={localizedRoutes} t={t} />
        </ThemeProvider>
      </HeroUIProvider>
    </>
  );
}
