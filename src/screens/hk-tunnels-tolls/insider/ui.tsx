import React, { JSX, useEffect, useState } from "react";
import { NextTollChangeInfo, TollChangeDirection, TrafficStatus } from "../tollUtils";
import { getLocalizedText, isChineseLocale, TunnelCamera, VehicleTypeIdentifier } from "../tunnelData";
import { BadgeColors } from "../components";

export function getInsiderHubPath(lang: string): string {
  return isChineseLocale(lang) ? `/${lang}/hk-tunnels-tolls/insider/` : "/hk-tunnels-tolls/insider/";
}

export function getInsiderTunnelPagePath(slug: string, lang: string): string {
  return isChineseLocale(lang) ? `/${lang}/hk-tunnels-tolls/insider/${slug}/` : `/hk-tunnels-tolls/insider/${slug}/`;
}

export const ETA_BADGE_COLORS: Record<TrafficStatus, BadgeColors> = {
  [TrafficStatus.Unknown]: {
    background: "bg-neutral-200/80 dark:bg-neutral-800/80",
    text: "text-neutral-900 dark:text-neutral-100",
  },
  [TrafficStatus.Smooth]: {
    background: "bg-green-200/80 dark:bg-green-900/80",
    text: "text-green-950 dark:text-green-100",
  },
  [TrafficStatus.Slow]: {
    background: "bg-amber-200/80 dark:bg-amber-900/80",
    text: "text-amber-950 dark:text-amber-100",
  },
  [TrafficStatus.Congested]: {
    background: "bg-red-200/80 dark:bg-red-900/80",
    text: "text-red-950 dark:text-red-100",
  },
  [TrafficStatus.Closed]: {
    background: "bg-red-200/80 dark:bg-red-900/80",
    text: "text-red-950 dark:text-red-100",
  },
};

export interface VehicleTabItem {
  key: VehicleTypeIdentifier;
  zhLabel: string;
  zhHansLabel: string;
  enLabel: string;
}

export const MOBILE_VEHICLE_TABS: VehicleTabItem[] = [
  { key: "privateCar", zhLabel: "私家車", zhHansLabel: "私家车", enLabel: "Car" },
  { key: "motorcycle", zhLabel: "電單車", zhHansLabel: "摩托车", enLabel: "Moto" },
  { key: "taxi", zhLabel: "的士", zhHansLabel: "出租车", enLabel: "Taxi" },
  { key: "light_commercial", zhLabel: "輕貨", zhHansLabel: "轻货", enLabel: "Van" },
  { key: "commercial", zhLabel: "重貨", zhHansLabel: "重货", enLabel: "Truck" },
];

export interface VehicleIconProps {
  vehicle: VehicleTypeIdentifier;
  className?: string;
}

export function VehicleIcon({ vehicle, className }: VehicleIconProps): JSX.Element {
  const svgClassName = className ? `fill-none ${className}` : "fill-none";
  switch (vehicle) {
    case "privateCar":
      return (
        <svg
          className={svgClassName}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 14v-2.2a1.5 1.5 0 0 1 1.1-1.45L6.5 9.5l2.2-3.4A1.5 1.5 0 0 1 10 5.4h4.4a1.5 1.5 0 0 1 1.3.75l2 3.35 2.1.6a1.5 1.5 0 0 1 1.2 1.47V14a1 1 0 0 1-1 1h-1.2" />
          <path d="M9.8 15h4.4" />
          <path d="M5.2 15H4a1 1 0 0 1-1-1" />
          <path d="M6.8 9.7h10.8" />
          <path d="M12.2 5.4v4.3" />
          <circle cx="7.5" cy="15.5" r="2.2" />
          <circle cx="16.5" cy="15.5" r="2.2" />
        </svg>
      );
    case "motorcycle":
      return (
        <svg
          className={svgClassName}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="6" cy="15.5" r="3" />
          <circle cx="18" cy="15.5" r="3" />
          <path d="M9 15.5h4.2l2.3-4.5H11l-1.8 2.2H6" />
          <path d="M13.5 7.5h2.2l2.3 8" />
          <path d="M8.5 10.5h3.5" />
          <path d="M15.7 7.5l1.6-1" />
        </svg>
      );
    case "taxi":
      return (
        <svg
          className={svgClassName}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="9.8" y="3.8" width="4.4" height="2.4" rx="0.5" />
          <path d="M3 15v-2.2a1.5 1.5 0 0 1 1.1-1.45L6.5 10.5l2.2-3.3a1.5 1.5 0 0 1 1.3-.7h4.4a1.5 1.5 0 0 1 1.3.7l2 3.3 2.1.6a1.5 1.5 0 0 1 1.2 1.47V15a1 1 0 0 1-1 1h-1.2" />
          <path d="M9.8 16h4.4" />
          <path d="M5.2 16H4a1 1 0 0 1-1-1" />
          <path d="M6.8 10.7h10.8" />
          <path d="M12.2 6.5v4.2" />
          <circle cx="7.5" cy="16.5" r="2.2" />
          <circle cx="16.5" cy="16.5" r="2.2" />
        </svg>
      );
    case "light_commercial":
      return (
        <svg
          className={svgClassName}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 15V7.5A1.5 1.5 0 0 1 4.5 6H15a1.5 1.5 0 0 1 1.3.75l2.4 4.25 1.4.5A1.5 1.5 0 0 1 21 12.9V15a1 1 0 0 1-1 1h-1.2" />
          <path d="M9.7 16h4.6" />
          <path d="M5.2 16H4a1 1 0 0 1-1-1" />
          <path d="M13 6v5.2h5.7" />
          <path d="M6.2 9.2h3.8" />
          <circle cx="7.5" cy="16.2" r="2.2" />
          <circle cx="16.5" cy="16.2" r="2.2" />
        </svg>
      );
    case "commercial":
      return (
        <svg
          className={svgClassName}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2.5 15.5v-8A1.5 1.5 0 0 1 4 6h9.5v9.5" />
          <path d="M13.5 9h3.8a1.5 1.5 0 0 1 1.3.75l2.2 3.75a1.5 1.5 0 0 1 .2.75V15a1 1 0 0 1-1 1h-0.8" />
          <path d="M2.5 15.5a1 1 0 0 0 1 1h1.3" />
          <path d="M9.2 16.5h5.6" />
          <path d="M15.6 9v3.5h4.3" />
          <circle cx="7" cy="16.5" r="2.2" />
          <circle cx="17" cy="16.5" r="2.2" />
        </svg>
      );
  }
}

function measureBottomAnchorOffset(): number {
  if (typeof document === "undefined" || typeof window === "undefined") return 0;
  const maxOffset = Math.round(window.innerHeight * 0.45);
  let best = 0;
  const nodes = document.querySelectorAll('ins.adsbygoogle[data-anchor-status="displayed"]');
  nodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    if (rect.height > 0 && rect.bottom >= window.innerHeight - 2 && rect.top > window.innerHeight / 2) {
      const offset = Math.round(window.innerHeight - rect.top);
      if (offset > best) best = offset;
    }
  });
  return Math.max(0, Math.min(best, maxOffset));
}

export interface CompactTollCountdownProps {
  nextChange: NextTollChangeInfo | null;
}

export function CompactTollCountdown({ nextChange }: CompactTollCountdownProps): JSX.Element | null {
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
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 min-[420px]:px-3 py-0.5 min-[420px]:py-1 text-[0.95rem] min-[420px]:text-[1.0625rem] sm:text-base font-bold tabular-nums whitespace-nowrap ${compactColors}`}
    >
      <svg className="w-3.5 h-3.5 min-[420px]:w-4 min-[420px]:h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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

export interface TrafficEtaBadgeProps {
  status: TrafficStatus;
  minutes: number | null;
  lang: string;
  isLoading: boolean;
}

export function TrafficEtaBadge({ status, minutes, lang, isLoading }: TrafficEtaBadgeProps): JSX.Element {
  const colors = ETA_BADGE_COLORS[status];
  const unitText = lang === "zh-hans" ? "分钟" : lang === "zh" ? "分鐘" : "min";
  const minutesLabel = minutes !== null ? String(minutes) : "--";
  const pulse = isLoading ? "animate-pulse" : "";
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md px-3 min-[420px]:px-3.5 pt-[5.5px] pb-[2.5px] min-[420px]:py-1.5 sm:py-1 text-[1.35rem] min-[420px]:text-[1.5rem] sm:text-xl font-bold tabular-nums leading-tight whitespace-nowrap ${colors.background} ${colors.text} ${pulse}`}
    >
      {`${minutesLabel} ${unitText}`}
    </span>
  );
}

export interface MobileVehicleNavProps {
  selectedVehicle: VehicleTypeIdentifier;
  onSelectVehicle: (vehicle: VehicleTypeIdentifier) => void;
  lang: string;
  ariaLabel: string;
}

export function MobileVehicleNav({
  selectedVehicle,
  onSelectVehicle,
  lang,
  ariaLabel,
}: MobileVehicleNavProps): JSX.Element {
  const [anchorOffset, setAnchorOffset] = useState<number>(0);

  useEffect(() => {
    const syncOffset = () => {
      const next = measureBottomAnchorOffset();
      setAnchorOffset((prev) => (prev === next ? prev : next));
      document.documentElement.style.setProperty("--hk-anchor-offset", `${next}px`);
    };

    syncOffset();
    window.addEventListener("resize", syncOffset);
    const observer = new MutationObserver(syncOffset);
    observer.observe(document.body, {
      childList: true,
      attributes: true,
      subtree: true,
      attributeFilter: ["style", "data-anchor-status"],
    });

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncOffset);
      document.documentElement.style.removeProperty("--hk-anchor-offset");
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        style={anchorOffset > 0 ? { bottom: `${anchorOffset}px` } : undefined}
        className="fixed inset-x-0 bottom-0 z-30 h-28 sm:hidden pointer-events-none bg-gradient-to-t from-[var(--background)] via-[var(--background)]/80 to-transparent"
      />
      <div
        role="radiogroup"
        aria-label={ariaLabel}
        style={anchorOffset > 0 ? { bottom: `${anchorOffset + 6}px` } : undefined}
        className={`fixed left-3 right-3 min-[420px]:left-4 min-[420px]:right-4 z-40 sm:hidden touch-none rounded-[28px] bg-white/95 dark:bg-[rgb(28,28,30)]/95 backdrop-blur-md border border-black/10 dark:border-white/15 shadow-lg shadow-black/15 dark:shadow-black/50 p-2 min-[420px]:p-2.5 min-h-[76px] min-[420px]:min-h-[80px] grid grid-cols-5 gap-1.5 min-[420px]:gap-2 select-none overscroll-none ${anchorOffset > 0 ? "" : "hk-mobile-nav-pill"}`}
      >
        {MOBILE_VEHICLE_TABS.map((item) => {
          const active = selectedVehicle === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelectVehicle(item.key)}
              className={`touch-manipulation rounded-[20px] py-1.5 min-[420px]:py-2 px-1 min-h-[58px] min-[420px]:min-h-[60px] flex flex-col items-center justify-center gap-1 min-[420px]:gap-1.5 text-[0.8125rem] min-[420px]:text-[0.9375rem] font-bold transition-colors ${
                active
                  ? "bg-primary text-white"
                  : "bg-neutral-100 dark:bg-zinc-800 text-neutral-800 dark:text-zinc-200"
              }`}
            >
              <VehicleIcon vehicle={item.key} className="w-7 h-7 min-[420px]:w-9 min-[420px]:h-9 shrink-0" />
              <span className="leading-tight whitespace-nowrap">
                {lang === "zh-hans" ? item.zhHansLabel : lang === "zh" ? item.zhLabel : item.enLabel}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export interface InsiderCctvGridProps {
  cameras: TunnelCamera[];
  lang: string;
}

export const InsiderCctvGrid = React.memo(function InsiderCctvGrid({
  cameras,
  lang,
}: InsiderCctvGridProps): JSX.Element | null {
  const isZhHans = lang === "zh-hans";
  const isZh = lang === "zh";
  const [refreshTick, setRefreshTick] = useState<number>(0);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRefreshTick(Math.floor(Date.now() / 120000));
    const id = setInterval(() => {
      setRefreshTick(Math.floor(Date.now() / 120000));
    }, 120000);
    return () => clearInterval(id);
  }, []);

  if (cameras.length === 0) return null;

  return (
    <section className="card-base-min min-[420px]:!p-3.5 sm:!p-4 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-1 mb-3">
        <h2 className="text-xl md:text-lg font-semibold">
          {isZhHans
            ? `实时交通快拍（${cameras.length}）`
            : isZh
              ? `即時交通快拍（${cameras.length}）`
              : `Live traffic cameras (${cameras.length})`}
        </h2>
        <span className="text-xs min-[420px]:text-sm sm:text-sm text-gray-500 dark:text-gray-400">
          {isZhHans
            ? "运输署每 2 分钟更新"
            : isZh
              ? "運輸署每 2 分鐘更新"
              : "Transport Department, updated every 2 min"}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cameras.map((cam) => {
          const label = getLocalizedText(cam.label, lang);
          const imgSrc =
            refreshTick > 0
              ? `https://tdcctv.data.one.gov.hk/${cam.id}.JPG?t=${refreshTick}`
              : `https://tdcctv.data.one.gov.hk/${cam.id}.JPG`;
          const hasFailed = failedIds[cam.id] === true;
          return (
            <figure
              key={cam.id}
              className="rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden bg-gray-50 dark:bg-gray-900"
            >
              <div className="aspect-[4/3] w-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                {hasFailed ? (
                  <span className="text-xs text-gray-500 dark:text-gray-400 px-3 text-center">
                    {isZhHans
                      ? "暂时无法加载交通快拍"
                      : isZh
                        ? "暫時無法載入交通快拍"
                        : "Traffic snapshot temporarily unavailable"}
                  </span>
                ) : (
                  <img
                    src={imgSrc}
                    alt={`${label} (${cam.id})`}
                    loading="lazy"
                    width={320}
                    height={240}
                    className="w-full h-full object-cover"
                    onError={() => setFailedIds((prev) => ({ ...prev, [cam.id]: true }))}
                  />
                )}
              </div>
              <figcaption className="px-3 py-1.5 text-xs min-[420px]:text-sm sm:text-sm text-gray-700 dark:text-gray-300 flex items-center justify-between gap-2">
                <span>{label}</span>
                <span className="text-xs min-[420px]:text-sm sm:text-xs text-gray-600 dark:text-gray-400 shrink-0">{cam.id}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
});
