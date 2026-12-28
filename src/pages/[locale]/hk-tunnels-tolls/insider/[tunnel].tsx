import { GetStaticPaths, GetStaticProps } from "next";
import * as fs from "fs/promises";
import * as path from "path";
import { getStaticLocaleProps, SUPPORTED_LOCALES } from "@/locale/i18n";
import InsiderTunnelDetailScreen, {
  InsiderTunnelDetailScreenProps,
} from "@/screens/hk-tunnels-tolls/insider/tunnel-detail";
import { getInsiderTunnelPagePath } from "@/screens/hk-tunnels-tolls/insider/ui";
import { TUNNEL_DETAIL_BY_SLUG, TUNNEL_DETAILS } from "@/screens/hk-tunnels-tolls/tunnelData";

export default function Page(props: InsiderTunnelDetailScreenProps) {
  return <InsiderTunnelDetailScreen {...props} />;
}

export const getStaticPaths: GetStaticPaths = async () => {
  const paths = SUPPORTED_LOCALES.flatMap((locale) =>
    TUNNEL_DETAILS.map((tunnel) => ({
      params: { locale, tunnel: tunnel.slug },
    })),
  );

  return {
    paths,
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<InsiderTunnelDetailScreenProps> = async ({ params }) => {
  const locale = typeof params?.locale === "string" ? params.locale : "";
  const tunnelSlug = typeof params?.tunnel === "string" ? params.tunnel : "";

  if (!SUPPORTED_LOCALES.includes(locale) || !TUNNEL_DETAIL_BY_SLUG[tunnelSlug]) {
    return { notFound: true };
  }

  const currentPath =
    locale === "en" ? `/en/hk-tunnels-tolls/insider/${tunnelSlug}/` : getInsiderTunnelPagePath(tunnelSlug, locale);
  const localeProps = await getStaticLocaleProps(locale, "hkTunnelsTolls", fs, path, currentPath);

  if (locale === "zh") {
    localeProps.hreflang = "zh-HK";
  } else if (locale === "zh-hans") {
    localeProps.hreflang = "zh-CN";
  }

  localeProps.localizedRoutes = [
    { lang: "zh", hreflang: "zh-HK", path: getInsiderTunnelPagePath(tunnelSlug, "zh") },
    { lang: "zh-hans", hreflang: "zh-CN", path: getInsiderTunnelPagePath(tunnelSlug, "zh-hans") },
    { lang: "en", path: getInsiderTunnelPagePath(tunnelSlug, "en") },
  ];

  return {
    props: {
      ...localeProps,
      tunnelSlug,
    },
  };
};
