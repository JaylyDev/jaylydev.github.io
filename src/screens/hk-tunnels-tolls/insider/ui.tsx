import { isChineseLocale } from "../tunnelData";

export function getInsiderHubPath(lang: string): string {
  return isChineseLocale(lang) ? `/${lang}/hk-tunnels-tolls/insider/` : "/hk-tunnels-tolls/insider/";
}

export function getInsiderTunnelPagePath(slug: string, lang: string): string {
  return isChineseLocale(lang) ? `/${lang}/hk-tunnels-tolls/insider/${slug}/` : `/hk-tunnels-tolls/insider/${slug}/`;
}

export {
  CompactTollCountdown,
  ETA_BADGE_COLORS,
  MOBILE_VEHICLE_TABS,
  MobileVehicleNav,
  TrafficEtaBadge,
  VehicleIcon,
} from "../ui";
export type {
  CompactTollCountdownProps,
  MobileVehicleNavProps,
  TrafficEtaBadgeProps,
  VehicleIconProps,
  VehicleTabItem,
} from "../ui";
export { TunnelCctvGrid as InsiderCctvGrid } from "../components";
export type { TunnelCctvGridProps as InsiderCctvGridProps } from "../components";
