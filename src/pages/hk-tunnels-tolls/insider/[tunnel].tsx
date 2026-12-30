import { GetStaticPaths, GetStaticProps } from "next";
import * as fs from "fs/promises";
import * as path from "path";
import { getStaticLocaleProps } from "@/locale/i18n";
import InsiderTunnelDetailScreen, {
  InsiderTunnelDetailScreenProps,
} from "@/screens/hk-tunnels-tolls/insider/tunnel-detail";
import { getInsiderTunnelPagePath } from "@/screens/hk-tunnels-tolls/insider/ui";
import { TUNNEL_DETAIL_BY_SLUG, TUNNEL_DETAILS } from "@/screens/hk-tunnels-tolls/tunnelData";

export default function Page(props: InsiderTunnelDetailScreenProps) {
  return <InsiderTunnelDetailScreen {...props} />;
}

export const getStaticPaths: GetStaticPaths = async () => {
  const paths = TUNNEL_DETAILS.map((tunnel) => ({
    params: { tunnel: tunnel.slug },
  }));

  return {
    paths,
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<InsiderTunnelDetailScreenProps> = async ({ params }) => {
  const tunnelSlug = typeof params?.tunnel === "string" ? params.tunnel : "";
  if (!TUNNEL_DETAIL_BY_SLUG[tunnelSlug]) {
    return { notFound: true };
  }

  const currentPath = getInsiderTunnelPagePath(tunnelSlug, "en");
  const localeProps = await getStaticLocaleProps("en", "hkTunnelsTolls", fs, path, currentPath);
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
