import React, { JSX, useEffect, useState } from "react";
import { NextTollChangeInfo, TollChangeDirection, TrafficStatus } from "../tollUtils";
import { TunnelCamera, VehicleTypeIdentifier } from "../tunnelData";
import { BadgeColors } from "../components";

export function getInsiderHubPath(lang: string): string {
  return lang === "zh" ? "/zh/hk-tunnels-tolls/insider/" : "/hk-tunnels-tolls/insider/";
}

export function getInsiderTunnelPagePath(slug: string, lang: string): string {
  return lang === "zh" ? `/zh/hk-tunnels-tolls/insider/${slug}/` : `/hk-tunnels-tolls/insider/${slug}/`;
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

export interface TimeOffsetOption {
  minutes: number;
  zhLabel: string;
  enLabel: string;
}

export const TIME_OFFSETS: TimeOffsetOption[] = [
  { minutes: 0, zhLabel: "現在", enLabel: "Now" },
  { minutes: 15, zhLabel: "+15分", enLabel: "+15m" },
  { minutes: 30, zhLabel: "+30分", enLabel: "+30m" },
  { minutes: 60, zhLabel: "+1小時", enLabel: "+1 hr" },
];

export interface VehicleTabItem {
  key: VehicleTypeIdentifier;
  icon: string;
  zhLabel: string;
  enLabel: string;
}

export const MOBILE_VEHICLE_TABS: VehicleTabItem[] = [
  { key: "privateCar", icon: "🚗", zhLabel: "私家車", enLabel: "Car" },
  { key: "motorcycle", icon: "🏍️", zhLabel: "電單車", enLabel: "Moto" },
  { key: "taxi", icon: "🚕", zhLabel: "的士", enLabel: "Taxi" },
  { key: "light_commercial", icon: "🚐", zhLabel: "輕貨", enLabel: "Van" },
  { key: "commercial", icon: "🚛", zhLabel: "重貨", enLabel: "Truck" },
];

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

export interface TrafficEtaBadgeProps {
  status: TrafficStatus;
  minutes: number | null;
  lang: string;
  isLoading: boolean;
}

export function TrafficEtaBadge({ status, minutes, lang, isLoading }: TrafficEtaBadgeProps): JSX.Element {
  const colors = ETA_BADGE_COLORS[status];
  const unitText = lang === "zh" ? "分鐘" : "min";
  const minutesLabel = minutes !== null ? String(minutes) : "--";
  const pulse = isLoading ? "animate-pulse" : "";
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md px-3 pt-[5.5px] pb-[2.5px] sm:py-1 text-[1.35rem] sm:text-xl font-bold tabular-nums leading-tight whitespace-nowrap ${colors.background} ${colors.text} ${pulse}`}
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
  const isZh = lang === "zh";
  return (
    <nav
      aria-label={ariaLabel}
      className="shrink-0 z-40 sm:hidden bg-white/95 dark:bg-[rgb(23,23,23)]/95 backdrop-blur border-t border-black/15 dark:border-white/20 px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1 select-none overscroll-none"
    >
      {MOBILE_VEHICLE_TABS.map((item) => {
        const active = selectedVehicle === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelectVehicle(item.key)}
            className={`touch-manipulation rounded-xl py-1.5 flex flex-col items-center justify-center gap-0.5 text-[13px] font-bold transition-colors ${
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
    <section className="card-base-min mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-1 mb-3">
        <h2 className="text-xl md:text-lg font-semibold">
          {isZh ? `即時交通快拍（${cameras.length}）` : `Live traffic cameras (${cameras.length})`}
        </h2>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {isZh ? "運輸署每 2 分鐘更新" : "Transport Department, updated every 2 min"}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cameras.map((cam) => {
          const label = isZh ? cam.label.zh : cam.label.en;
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
                    {isZh ? "暫時無法載入交通快拍" : "Traffic snapshot temporarily unavailable"}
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
              <figcaption className="px-3 py-1.5 text-xs sm:text-sm text-gray-700 dark:text-gray-300 flex items-center justify-between gap-2">
                <span>{label}</span>
                <span className="text-xs text-gray-600 dark:text-gray-400 shrink-0">{cam.id}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
});
