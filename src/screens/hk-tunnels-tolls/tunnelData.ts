import registryInfo from "./data/registry.json";

export const SITE_URL = "https://jaylydev.github.io";
export const GITHUB_REPO_URL = "https://github.com/JaylyDev/jaylydev.github.io";

export function getOgImageUrl(lang: string): string {
  return `${SITE_URL}/hk-tunnels-tolls/${lang === "zh" ? "og-image-zh.png" : "og-image.png"}`;
}

export type VehicleTypeIdentifier = keyof typeof registryInfo.vehicleTypes;
export type HKTunnelIdentifier = keyof typeof registryInfo.tunnels;

export interface BilingualText {
  zh: string;
  en: string;
}

export interface TunnelCamera {
  id: string;
  label: BilingualText;
}

export interface ExtraTrafficIndicator {
  loc: string;
  dest: string;
  approachMinutes: number;
}

export interface ExtraDirectionRoute {
  direction: string;
  speedLimitKmh: number;
  indicators: ExtraTrafficIndicator[];
  irnSegmentIds?: string[];
}

export interface TunnelDetailConfig {
  slug: string;
  registryKey: HKTunnelIdentifier | null;
  isFree: boolean;
  color: string;
  lengthKm: number;
  speedLimitKmh: number;
  shortName: BilingualText;
  officialName: BilingualText;
  seoTitle: BilingualText;
  seoDescription: BilingualText;
  h1: BilingualText;
  connectingRoads: BilingualText;
  hkeTollNote: BilingualText;
  alternativeRoutes: BilingualText;
  siblingSlugs: string[];
  cameras: TunnelCamera[];
  extraRoutes?: ExtraDirectionRoute[];
}

export interface FreeTunnelEntry {
  slug?: string;
  name: BilingualText;
  connectingRoads: BilingualText;
  note: BilingualText;
}

export interface FaqItem {
  question: BilingualText;
  answer: BilingualText;
}

export const TUNNEL_DETAILS: TunnelDetailConfig[] = [
  {
    slug: "tai-lam-tunnel",
    registryKey: "tai_lam",
    isFree: false,
    color: "#16a34a",
    lengthKm: 3.8,
    speedLimitKmh: 80,
    shortName: { zh: "大欖隧道", en: "Tai Lam Tunnel" },
    officialName: { zh: "大欖隧道（三號幹線郊野公園段）", en: "Tai Lam Tunnel (Route 3 Country Park Section)" },
    seoTitle: {
      zh: "大欖隧道收費及即時路況 | 分時段收費表與交通快拍",
      en: "Tai Lam Tunnel tolls and live traffic | Time-varying rates and cameras",
    },
    seoDescription: {
      zh: "查詢大欖隧道即時分時段收費、私家車（HK$18 至 HK$45）及各車輛類型收費、元朗與汀九方向行車時間及交通快拍。",
      en: "Check live Tai Lam Tunnel time-varying tolls ($18 to $45 for private cars), journey times toward Yuen Long and Ting Kau, next rate change, and traffic cameras.",
    },
    h1: { zh: "大欖隧道收費及即時路況", en: "Tai Lam Tunnel tolls and live traffic" },
    connectingRoads: {
      zh: "經青朗公路連接汀九（往荃灣及九龍）與八鄉、元朗及錦田。",
      en: "Links Ting Kau (toward Tsuen Wan and Kowloon) with Pat Heung, Yuen Long, and Kam Tin via Tsing Long Highway.",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。平日過渡時段私家車每 2 分鐘調整 HK$2，星期日及公眾假期全日劃一收費。",
      en: "HKeToll collects tolls automatically with no toll booths. During weekday transition periods, private car tolls step up or down by HK$2 every 2 minutes. Sundays and public holidays use a flat rate all day.",
    },
    alternativeRoutes: {
      zh: "如大欖隧道擠塞，往返元朗、屯門與市區可改行免費的屯門公路；往大嶼山及機場可經元朗公路轉屯門赤鱲角隧道。",
      en: "When queues form, drivers heading between Yuen Long or Tuen Mun and Kowloon can take the toll-free Tuen Mun Road. For Lantau and the airport, take Yuen Long Highway to the Tuen Mun-Chek Lap Kok Tunnel.",
    },
    siblingSlugs: ["western-harbour-crossing", "shing-mun-tunnels", "eagles-nest-tunnel"],
    cameras: [
      { id: "TL102F", label: { zh: "大欖隧道元朗入口", en: "Tai Lam Tunnel - Yuen Long Side" } },
      { id: "TL103F", label: { zh: "大欖隧道汀九入口", en: "Tai Lam Tunnel - Ting Kau Side" } },
      { id: "AID03116", label: { zh: "青朗公路近大欖隧道九龍入口 - 北行", en: "Tsing Long Highway near Tai Lam Tunnel Entrance from Kowloon - Northbound" } },
      { id: "AID03201", label: { zh: "青朗公路近大欖隧道九龍出口 - 南行", en: "Tsing Long Highway near Tai Lam Tunnel exit to Kowloon - Southbound" } },
      { id: "AID03117", label: { zh: "青朗公路近港鐵八鄉維修中心 - 北行 (1)", en: "Tsing Long Highway near MTR Pat Heung Maintenance Centre - Northbound (1)" } },
      { id: "TDS30002", label: { zh: "青朗公路近八鄉車廠 - 南行", en: "Tsing Long Highway near Pat Heung Depot - Southbound" } },
      { id: "TDS30001", label: { zh: "青朗公路近河背 - 南行", en: "Tsing Long Highway near Ho Pui - Southbound" } },
      { id: "AID03115", label: { zh: "青朗公路近帝景軒 - 北行", en: "Tsing Long Highway near Royal View Hotel - Northbound" } },
    ],
  },
  {
    slug: "western-harbour-crossing",
    registryKey: "whc",
    isFree: false,
    color: "#0891b2",
    lengthKm: 2.0,
    speedLimitKmh: 80,
    shortName: { zh: "西隧", en: "Western Harbour Crossing (WHC)" },
    officialName: { zh: "西區海底隧道", en: "Western Harbour Crossing" },
    seoTitle: {
      zh: "西隧收費及即時路況 | 西區海底隧道分時段收費與交通快拍",
      en: "Western Harbour Crossing (WHC) tolls and live traffic | Time-varying rates",
    },
    seoDescription: {
      zh: "查詢西區海底隧道（西隧）即時分時段收費、往港島及九龍行車時間、下一次轉價倒數及交通快拍。",
      en: "Check live Western Harbour Crossing (WHC) time-varying tolls ($20 to $60 for private cars), cross-harbour journey times, next rate change, and traffic cameras.",
    },
    h1: { zh: "西隧收費及即時路況", en: "Western Harbour Crossing tolls and live traffic" },
    connectingRoads: {
      zh: "連接西九龍公路（往油麻地、尖沙咀、葵涌及機場）與港島西營盤干諾道西及林士街天橋。",
      en: "Links West Kowloon Highway (toward Yau Ma Tei, Kwai Chung, and the airport) with Sai Ying Pun, Connaught Road West, and Rumsey Street Flyover.",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。於過海的士站上車的乘客只需付單程隧道費，在其他地點上車則須付來回程隧道費。",
      en: "HKeToll collects tolls automatically with no toll booths. Taxi passengers boarding at a cross-harbour taxi stand pay a single toll, while trips starting elsewhere pay both outbound and return tolls.",
    },
    alternativeRoutes: {
      zh: "如西九龍公路或干諾道西天橋出現車龍，可比較紅隧或東隧的即時行車時間再決定過海路線。",
      en: "If queues back up along West Kowloon Highway or Connaught Road West, compare live journey times for the Cross-Harbour Tunnel and Eastern Harbour Crossing before crossing.",
    },
    siblingSlugs: ["cross-harbour-tunnel", "eastern-harbour-crossing", "tai-lam-tunnel"],
    cameras: [
      { id: "H702F", label: { zh: "西區海底隧道香港入口", en: "Western Harbour Crossing Hong Kong Side" } },
      { id: "K901F", label: { zh: "西區海底隧道九龍入口", en: "Western Harbour Crossing Kowloon Side" } },
      { id: "AID03211", label: { zh: "西九龍公路近百周年變電站 - 南行", en: "West Kowloon Highway near Centenary Substation - Southbound" } },
      { id: "AID03106", label: { zh: "西九龍公路近百周年變電站 - 北行", en: "West Kowloon Highway near Centenary Substation - Northbound" } },
      { id: "H703F", label: { zh: "干諾道西", en: "Connaught Road West" } },
      { id: "AID04104", label: { zh: "干諾道西天橋近中山紀念公園 - 東行", en: "Connaught Road West Flyover near Sun Yat Sen Memorial Park - Eastbound" } },
      { id: "AID04220", label: { zh: "干諾道西天橋近中山紀念公園 - 西行", en: "Connaught Road West Flyover near Sun Yat Sen Memorial Park - Westbound" } },
      { id: "AID04103", label: { zh: "干諾道西天橋近西港中心 - 東行", en: "Connaught Road West Flyover near The Westpoint - Eastbound" } },
      { id: "AID04221", label: { zh: "干諾道西天橋近萬怡酒店 - 西行", en: "Connaught Road West Flyover near Courtyard - Westbound" } },
      { id: "AID04102", label: { zh: "干諾道西天橋近匯港中心 - 東行", en: "Connaught Road West Flyover near Western Harbour Centre - Eastbound" } },
    ],
  },
  {
    slug: "cross-harbour-tunnel",
    registryKey: "cht",
    isFree: false,
    color: "#dc2626",
    lengthKm: 1.86,
    speedLimitKmh: 70,
    shortName: { zh: "紅隧", en: "Cross-Harbour Tunnel (CHT)" },
    officialName: { zh: "紅磡海底隧道", en: "Cross-Harbour Tunnel" },
    seoTitle: {
      zh: "紅隧收費及即時路況 | 紅磡海底隧道分時段收費與交通快拍",
      en: "Cross-Harbour Tunnel (CHT) tolls and live traffic | Time-varying rates",
    },
    seoDescription: {
      zh: "查詢紅磡海底隧道（紅隧）即時分時段收費、往港島銅鑼灣及九龍紅磡行車時間、下一次轉價倒數及交通快拍。",
      en: "Check live Cross-Harbour Tunnel (CHT) time-varying tolls ($20 to $40 for private cars), journey times toward Hong Kong Island and Kowloon, next rate change, and traffic cameras.",
    },
    h1: { zh: "紅隧收費及即時路況", en: "Cross-Harbour Tunnel tolls and live traffic" },
    connectingRoads: {
      zh: "連接九龍紅磡康莊道、公主道與港島銅鑼灣告士打道及堅拿道天橋（可駁香港仔隧道）。",
      en: "Links Hung Hom (Hong Chong Road and Princess Margaret Road) with Causeway Bay (Gloucester Road and Canal Road Flyover toward Aberdeen Tunnel).",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。於過海的士站上車的乘客只需付單程隧道費，在其他地點上車則須付來回程隧道費。",
      en: "HKeToll collects tolls automatically with no toll booths. Taxi passengers boarding at a cross-harbour taxi stand pay a single toll, while trips starting elsewhere pay both outbound and return tolls.",
    },
    alternativeRoutes: {
      zh: "繁忙時間紅磡及銅鑼灣入口經常排長龍。往中環或港島西可改行西隧，往觀塘或港島東可改行東隧。",
      en: "Queues often form at Hung Hom and Causeway Bay during peak hours. Take the Western Harbour Crossing for Central or western Hong Kong Island, or the Eastern Harbour Crossing for Kwun Tong and Island East.",
    },
    siblingSlugs: ["western-harbour-crossing", "eastern-harbour-crossing", "aberdeen-tunnel"],
    cameras: [
      { id: "H207F", label: { zh: "海底隧道香港入口", en: "Cross Harbour Tunnel Hong Kong Side" } },
      { id: "K107F", label: { zh: "海底隧道九龍入口", en: "Cross Harbour Tunnel Kowloon Side" } },
      { id: "AID01111", label: { zh: "康莊道近香港理工大學 - 北行（1）", en: "Hong Chong Road near The Hong Kong Polytechnic University - Northbound (1)" } },
      { id: "AID01112", label: { zh: "康莊道近香港理工大學 - 北行（2）", en: "Hong Chong Road near The Hong Kong Polytechnic University - Northbound (2)" } },
      { id: "AID01213", label: { zh: "康莊道近香港理工大學 - 南行", en: "Hong Chong Road near The Hong Kong Polytechnic University - Southbound" } },
      { id: "AID01214", label: { zh: "堅拿道天橋近伊利莎伯大廈 - 南行", en: "Canal Road Flyover near Elizabeth House - Southbound" } },
      { id: "H904F", label: { zh: "堅拿道天橋近告士打道", en: "Canal Road Flyover near Gloucester Road" } },
      { id: "H215F", label: { zh: "告士打道近灣仔交匯處", en: "Gloucester Road near Wan Chai Interchange" } },
      { id: "AID01110", label: { zh: "堅拿道天橋近灣仔消防局 - 北行", en: "Canal Road Flyover near Wan Chai Fire Station - Northbound" } },
      { id: "K109F", label: { zh: "漆咸道近公主道", en: "Chatham Road near Princess Margaret Road" } },
      { id: "AID01215", label: { zh: "堅拿道天橋近永德大廈 - 南行", en: "Canal Road Flyover near Wing Tak Building - Southbound" } },
      { id: "AID01212", label: { zh: "公主道近京士柏道花園 - 南行", en: "Princess Margaret Road near King's Park -Southbound" } },
    ],
  },
  {
    slug: "eastern-harbour-crossing",
    registryKey: "ehc",
    isFree: false,
    color: "#ca8a04",
    lengthKm: 2.29,
    speedLimitKmh: 70,
    shortName: { zh: "東隧", en: "Eastern Harbour Crossing (EHC)" },
    officialName: { zh: "東區海底隧道", en: "Eastern Harbour Crossing" },
    seoTitle: {
      zh: "東隧收費及即時路況 | 東區海底隧道分時段收費與交通快拍",
      en: "Eastern Harbour Crossing (EHC) tolls and live traffic | Time-varying rates",
    },
    seoDescription: {
      zh: "查詢東區海底隧道（東隧）即時分時段收費、往港島鰂魚涌及九龍茶果嶺行車時間、下一次轉價倒數及交通快拍。",
      en: "Check live Eastern Harbour Crossing (EHC) time-varying tolls ($20 to $40 for private cars), journey times toward Kowloon and Hong Kong Island, next rate change, and traffic cameras.",
    },
    h1: { zh: "東隧收費及即時路況", en: "Eastern Harbour Crossing tolls and live traffic" },
    connectingRoads: {
      zh: "連接九龍油塘、觀塘繞道及將軍澳藍田隧道與港島鰂魚涌東區走廊。",
      en: "Links Yau Tong, Kwun Tong Bypass, and the Tseung Kwan O-Lam Tin Tunnel with Quarry Bay on the Island Eastern Corridor.",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。於過海的士站上車的乘客只需付單程隧道費，在其他地點上車則須付來回程隧道費。",
      en: "HKeToll collects tolls automatically with no toll booths. Taxi passengers boarding at a cross-harbour taxi stand pay a single toll, while trips starting elsewhere pay both outbound and return tolls.",
    },
    alternativeRoutes: {
      zh: "如觀塘繞道或東區走廊往東隧方向擠塞，往灣仔或中環可改行紅隧或西隧。",
      en: "If queues build up on Kwun Tong Bypass or the Island Eastern Corridor, take the Cross-Harbour Tunnel or Western Harbour Crossing for Wan Chai and Central.",
    },
    siblingSlugs: ["western-harbour-crossing", "cross-harbour-tunnel", "tseung-kwan-o-tunnel", "tates-cairn-tunnel"],
    cameras: [
      { id: "K952F", label: { zh: "東區海底隧道九龍入口", en: "Eastern Harbour Crossing Kowloon Side" } },
      { id: "AID04222", label: { zh: "東區走廊近東區海底隧道 - 西行", en: "Island Eastern Corridor near EHC - Westbound" } },
      { id: "AID04213", label: { zh: "東區走廊近鰂魚涌公園一期 - 西行 (2)", en: "Island Eastern Corridor near Quarry Bay Park Phase 1 - Westbound (2)" } },
      { id: "AID04111", label: { zh: "東區走廊近鰂魚涌公園一期 - 東行", en: "Island Eastern Corridor near Quarry Bay Park Phase 1 - Eastbound" } },
      { id: "AID04214", label: { zh: "東區走廊近鰂魚涌公園二期 - 西行", en: "Island Eastern Corridor near Quarry Bay Park Phase 2 - Westbound" } },
      { id: "AID04110", label: { zh: "東區走廊近鰂魚涌公園二期 - 東行", en: "Island Eastern Corridor near Quarry Bay Park Phase 2 - Eastbound" } },
      { id: "AID04211", label: { zh: "東區走廊近太古城 - 西行 (2)", en: "Island Eastern Corridor near Taikoo Shing - Westbound (2)" } },
      { id: "H803F", label: { zh: "東區走廊近鰂魚涌公園", en: "Island Eastern Corridor near Quarry Bay Park" } },
      { id: "AID04112", label: { zh: "東區走廊近太古城 - 東行", en: "Island Eastern Corridor near Taikoo Shing - Eastbound" } },
      { id: "AID02104", label: { zh: "觀塘繞道近匯景花園 - 西行", en: "Kwun Tong Bypass near Sceneway Garden - Westbound" } },
    ],
  },
  {
    slug: "tates-cairn-tunnel",
    registryKey: "tates_cairn",
    isFree: false,
    color: "#7c3aed",
    lengthKm: 4.0,
    speedLimitKmh: 70,
    shortName: { zh: "大老山隧道", en: "Tate's Cairn Tunnel" },
    officialName: { zh: "大老山隧道", en: "Tate's Cairn Tunnel" },
    seoTitle: {
      zh: "大老山隧道收費及即時路況 | 各車輛類型收費表與交通快拍",
      en: "Tate's Cairn Tunnel tolls and live traffic | Fixed rates and cameras",
    },
    seoDescription: {
      zh: "查詢大老山隧道各車輛類型全日固定收費、往沙田及九龍行車時間與交通快拍。",
      en: "Check Tate's Cairn Tunnel fixed all-day tolls by vehicle class, live journey times toward Sha Tin and Kowloon, and traffic cameras.",
    },
    h1: { zh: "大老山隧道收費及即時路況", en: "Tate's Cairn Tunnel tolls and live traffic" },
    connectingRoads: {
      zh: "連接九龍鑽石山、觀塘繞道與沙田石門、馬鞍山及大埔（吐露港公路）。",
      en: "Links Diamond Hill and Kwun Tong Bypass in East Kowloon with Shek Mun, Ma On Shan, and Tai Po via Tolo Highway.",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。此隧道不設分時段收費，但收費按車輛類型而異。",
      en: "HKeToll collects tolls automatically with no toll booths. Tolls stay fixed all day and vary by vehicle class.",
    },
    alternativeRoutes: {
      zh: "繁忙時間往沙田或九龍如見車龍，可改行獅子山隧道（HK$8）或尖山隧道（HK$8）。",
      en: "When queues extend toward Sha Tin or Diamond Hill, take Lion Rock Tunnel (HK$8) or Eagle's Nest Tunnel (HK$8).",
    },
    siblingSlugs: ["lion-rock-tunnel", "eagles-nest-tunnel", "shing-mun-tunnels", "eastern-harbour-crossing"],
    cameras: [
      { id: "K931F", label: { zh: "大老山隧道九龍入口", en: "Tate's Cairn Tunnel Kowloon Side" } },
      { id: "ST942F", label: { zh: "大老山隧道沙田入口", en: "Tate's Cairn Tunnel Shatin Side" } },
      { id: "AID02118", label: { zh: "大老山隧道近收費廣場 - 北行", en: "Tate's Cairn Tunnel near Toll Plaza - Northbound" } },
      { id: "AID02201", label: { zh: "大老山公路近志蓮淨院 - 南行", en: "Tate's Cairn Highway near Chi Lin Nunnery - Southbound" } },
      { id: "AID02117", label: { zh: "大老山公路近志蓮淨院 - 北行", en: "Tate's Cairn Highway near Chi Lin Nunnery - Northbound" } },
      { id: "TDS20001", label: { zh: "大老山公路近香港駕駛學院 - 沙田 - 南行", en: "Tate's Cairn Highway near Hong Kong School of Motoring - Sha Tin - Southbound" } },
      { id: "AID02119", label: { zh: "大老山公路近駕駛學院 - 北行", en: "Tate's Cairn Highway near HK School of Motoring - Northbound" } },
      { id: "AID02202", label: { zh: "大老山公路近彩虹邨 - 南行", en: "Tate's Cairn Highway near Choi Hung Estate - Southbound" } },
      { id: "TDS20002", label: { zh: "大老山公路近石門河濱花園 - 南行", en: "Tate's Cairn Highway near Shek Mun Riverside Garden - Southbound" } },
      { id: "AID02116", label: { zh: "觀塘繞道近彩虹邨 - 北行", en: "Kwun Tong Bypass near Choi Hung Estate - Northbound" } },
    ],
  },
  {
    slug: "lion-rock-tunnel",
    registryKey: "lion_rock",
    isFree: false,
    color: "#e11d48",
    lengthKm: 1.4,
    speedLimitKmh: 70,
    shortName: { zh: "獅子山隧道", en: "Lion Rock Tunnel" },
    officialName: { zh: "獅子山隧道", en: "Lion Rock Tunnel" },
    seoTitle: {
      zh: "獅子山隧道（獅隧）收費及即時路況 | HK$8 收費與交通快拍",
      en: "Lion Rock Tunnel tolls and live traffic | Flat $8 rate and cameras",
    },
    seoDescription: {
      zh: "查詢獅子山隧道（獅隧）HK$8 劃一收費、往沙田及九龍窩打老道行車時間與交通快拍。",
      en: "Check Lion Rock Tunnel live traffic toward Sha Tin and Kowloon, the flat HK$8 toll, journey times, and traffic cameras.",
    },
    h1: { zh: "獅子山隧道（獅隧）收費及即時路況", en: "Lion Rock Tunnel tolls and live traffic" },
    connectingRoads: {
      zh: "連接九龍塘窩打老道、龍翔道與沙田獅子山隧道公路及大圍。",
      en: "Links Kowloon Tong (Waterloo Road and Lung Cheung Road) with Sha Tin and Tai Wai.",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。未安裝車輛貼的車主須於 14 個工作天內透過「易通行」補交。",
      en: "HKeToll collects tolls automatically with no toll booths. Drivers without a vehicle tag must settle the toll online or at a convenience store within 14 business days.",
    },
    alternativeRoutes: {
      zh: "上下班時間獅隧經常擠塞。往西九龍可改行尖山隧道（HK$8），往東九龍可改行大老山隧道（HK$20）。",
      en: "Peak-hour queues are common on both approaches. Take Eagle's Nest Tunnel (HK$8) for West Kowloon, or Tate's Cairn Tunnel (HK$20) for East Kowloon.",
    },
    siblingSlugs: ["tates-cairn-tunnel", "eagles-nest-tunnel", "shing-mun-tunnels"],
    cameras: [
      { id: "AID01123", label: { zh: "獅子山隧道公路近九龍入口 - 北行", en: "Lion Rock Tunnel Road near Entrance from Kowloon - Northbound" } },
      { id: "AID01201", label: { zh: "獅子山隧道公路近九龍出口 - 南行", en: "Lion Rock Tunnel Road near Exit to Kowloon - Southbound" } },
      { id: "AID01124", label: { zh: "獅子山隧道公路近收費廣場 - 北行", en: "Lion Rock Tunnel Road near Toll Plaza - Northbound" } },
      { id: "TDS10013", label: { zh: "獅子山隧道公路近仁安醫院 - 南行", en: "Lion Rock Tunnel Road near Union Hospital - Southbound" } },
      { id: "TDS10012", label: { zh: "獅子山隧道公路近世界花園 - 南行", en: "Lion Rock Tunnel Road near World-wide Gardens - Southbound" } },
      { id: "AID01125", label: { zh: "獅子山隧道公路近世界花園 - 北行", en: "Lion Rock Tunnel Road near Worldwide Gardens - Northbound" } },
      { id: "AID01202", label: { zh: "窩打老道近和域道 - 南行", en: "Waterloo Road near Warwick Road - Southbound" } },
      { id: "AID01122", label: { zh: "窩打老道近和域道 - 北行", en: "Waterloo Road near Warwick Road - Northbound" } },
      { id: "K502F", label: { zh: "窩打老道/歌和老街", en: "Waterloo Road/Cornwall Street" } },
    ],
  },
  {
    slug: "aberdeen-tunnel",
    registryKey: "aberdeen",
    isFree: false,
    color: "#2563eb",
    lengthKm: 1.9,
    speedLimitKmh: 70,
    shortName: { zh: "香港仔隧道", en: "Aberdeen Tunnel" },
    officialName: { zh: "香港仔隧道", en: "Aberdeen Tunnel" },
    seoTitle: {
      zh: "香港仔隧道收費及即時路況 | HK$8 收費與交通快拍",
      en: "Aberdeen Tunnel tolls and live traffic | Flat $8 rate and cameras",
    },
    seoDescription: {
      zh: "查詢香港仔隧道 HK$8 劃一收費、往灣仔跑馬地及香港仔黃竹坑行車時間與交通快拍。",
      en: "Check Aberdeen Tunnel live traffic toward Wan Chai and Aberdeen, the flat HK$8 toll, journey times, and traffic cameras.",
    },
    h1: { zh: "香港仔隧道收費及即時路況", en: "Aberdeen Tunnel tolls and live traffic" },
    connectingRoads: {
      zh: "連接港島南區黃竹坑、香港仔與灣仔堅拿道天橋及跑馬地。",
      en: "Links Wong Chuk Hang and Aberdeen in Southern District with Wan Chai (Canal Road Flyover) and Happy Valley.",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。未安裝車輛貼的車主須於 14 個工作天內透過「易通行」補交。",
      en: "HKeToll collects tolls automatically with no toll booths. Drivers without a vehicle tag must settle the toll online or at a convenience store within 14 business days.",
    },
    alternativeRoutes: {
      zh: "北行往灣仔及紅隧如實施間歇性封閉或出現車龍，可改經薄扶林道、南風道或深水灣道出市區。",
      en: "When intermittent closures or queues slow northbound traffic toward Wan Chai, take Pok Fu Lam Road, Nam Fung Road, or Deep Water Bay Road.",
    },
    siblingSlugs: ["cross-harbour-tunnel", "western-harbour-crossing", "eastern-harbour-crossing"],
    cameras: [
      { id: "H210F", label: { zh: "香港仔隧道灣仔入口", en: "Aberdeen Tunnel - Wan Chai Side" } },
      { id: "H421F", label: { zh: "香港仔隧道香港仔入口", en: "Aberdeen Tunnel - Aberdeen Side" } },
      { id: "AID01217", label: { zh: "香港仔隧道近收費廣場 - 西行", en: "Aberdeen Tunnel near Toll Plaza - Westbound" } },
      { id: "AID01107", label: { zh: "香港仔隧道近黃竹坑醫院 - 東行", en: "Aberdeen Tunnel near Wong Chuk Hang Hospital - Eastbound" } },
      { id: "AID01108", label: { zh: "黃泥涌峽天橋近馬場 - 北行", en: "Wong Nai Chung Gap Flyover near Racecourse - Northbound" } },
      { id: "AID01216", label: { zh: "黃泥涌峽天橋近馬場 - 南行", en: "Wong Nai Chung Gap Flyover near Racecourse - Southbound" } },
      { id: "AID01218", label: { zh: "黃竹坑道近黃竹坑體育館 - 西行", en: "Wong Chuk Hang Road near Wong Chuk Hang Sports Centre - Westbound" } },
      { id: "AID01109", label: { zh: "堅拿道天橋近木球會 - 北行", en: "Canal Road Flyover near Cricket Club - Northbound" } },
      { id: "AID01106", label: { zh: "黃竹坑道近香港醫學專科學院 - 東行", en: "Wong Chuk Hang Road near Hong Kong Academy of Medicine - Eastbound" } },
      { id: "H401F", label: { zh: "黃竹坑道近香港仔隧道", en: "Wong Chuk Hang Road near Aberdeen Tunnel" } },
    ],
  },
  {
    slug: "shing-mun-tunnels",
    registryKey: "shing_mun",
    isFree: false,
    color: "#059669",
    lengthKm: 2.6,
    speedLimitKmh: 70,
    shortName: { zh: "城門隧道", en: "Shing Mun Tunnels" },
    officialName: { zh: "城門隧道", en: "Shing Mun Tunnels" },
    seoTitle: {
      zh: "城門隧道（城隧）收費及即時路況 | HK$8 收費與交通快拍",
      en: "Shing Mun Tunnels tolls and live traffic | Flat $8 rate and cameras",
    },
    seoDescription: {
      zh: "查詢城門隧道（城隧）HK$8 劃一收費、往沙田及荃灣象鼻山路行車時間與交通快拍。",
      en: "Check Shing Mun Tunnels live traffic between Sha Tin and Tsuen Wan, the flat HK$8 toll, journey times, and traffic cameras.",
    },
    h1: { zh: "城門隧道（城隧）收費及即時路況", en: "Shing Mun Tunnels tolls and live traffic" },
    connectingRoads: {
      zh: "連接荃灣象鼻山路（往葵涌、青衣及屯門）與沙田大圍及沙田市中心。",
      en: "Links Cheung Pei Shan Road in Tsuen Wan (toward Kwai Chung, Tsing Yi, and Tuen Mun) with Tai Wai and Sha Tin Town Centre.",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。未安裝車輛貼的車主須於 14 個工作天內透過「易通行」補交。",
      en: "HKeToll collects tolls automatically with no toll booths. Drivers without a vehicle tag must settle the toll online or at a convenience store within 14 business days.",
    },
    alternativeRoutes: {
      zh: "如往荃灣或沙田方向擠塞，可改行青沙公路經尖山隧道（HK$8），再接呈祥道或長青隧道。",
      en: "When queues form between Tsuen Wan and Sha Tin, take Tsing Sha Highway through Eagle's Nest Tunnel (HK$8), then connect to Ching Cheung Road or Cheung Ching Tunnel.",
    },
    siblingSlugs: ["eagles-nest-tunnel", "lion-rock-tunnel", "tates-cairn-tunnel", "tai-lam-tunnel"],
    cameras: [
      { id: "SM934F", label: { zh: "城門隧道沙田入口", en: "Shing Mun Tunnel Shatin Side" } },
      { id: "AID09110", label: { zh: "城門隧道公路近沙田入口 - 東行", en: "Shing Mun Tunnel Road near Entrance from Shatin - Eastbound" } },
      { id: "TDS90015", label: { zh: "城門隧道近信善玄宮 - 西行", en: "Shing Mun Tunnel Road near Shun Shin Chee Kit Yin Koon - Westbound" } },
      { id: "AID09201", label: { zh: "象鼻山路近可風中學 - 西行", en: "Cheung Pei Shan Road near Ho Fung College - Westbound" } },
      { id: "AID09109", label: { zh: "象鼻山路近可風中學 - 東行", en: "Cheung Pei Shan Road near Ho Fung College - Eastbound" } },
      { id: "AID09202", label: { zh: "象鼻山路近和宜合道交匯處 - 西行", en: "Cheung Pei Shan Road near Wo Yi Hop Road Interchange - Westbound" } },
      { id: "TDS90014", label: { zh: "城門隧道近普光明寺 - 西行", en: "Shing Mun Tunnel Road near Puguangming Temple - Westbound" } },
      { id: "AID09108", label: { zh: "象鼻山路近和宜合道交匯處 - 東行", en: "Cheung Pei Shan Road near Wo Yi Hop Road Interchange - Eastbound" } },
      { id: "AID09111", label: { zh: "城門隧道公路近普光明寺 - 東行", en: "Shing Mun Tunnel Road near Puguangming Temple - Eastbound" } },
    ],
  },
  {
    slug: "eagles-nest-tunnel",
    registryKey: "eagles_nest",
    isFree: false,
    color: "#0d9488",
    lengthKm: 3.8,
    speedLimitKmh: 80,
    shortName: { zh: "尖山隧道", en: "Eagle's Nest Tunnel" },
    officialName: {
      zh: "尖山隧道及沙田嶺隧道（青沙管制區）",
      en: "Eagle's Nest Tunnel and Sha Tin Heights Tunnel (Tsing Sha Control Area)",
    },
    seoTitle: {
      zh: "尖山隧道及沙田嶺隧道收費及即時路況 | 青沙管制區 HK$8 與交通快拍",
      en: "Eagle's Nest Tunnel tolls and live traffic | Tsing Sha Control Area",
    },
    seoDescription: {
      zh: "查詢尖山隧道及沙田嶺隧道（青沙管制區）HK$8 劃一收費、往荔枝角及沙田行車時間與交通快拍。",
      en: "Check Eagle's Nest and Sha Tin Heights Tunnel (Tsing Sha Control Area) live traffic, the flat HK$8 toll, journey times, and traffic cameras.",
    },
    h1: {
      zh: "尖山隧道及沙田嶺隧道收費及即時路況",
      en: "Eagle's Nest and Sha Tin Heights Tunnel tolls and live traffic",
    },
    connectingRoads: {
      zh: "經青沙公路連接西九龍、荔枝角及昂船洲大橋（往機場）與沙田大圍及大埔公路。",
      en: "Links West Kowloon, Lai Chi Kok, and Stonecutters Bridge (toward the airport) with Tai Wai and Tai Po Road via Tsing Sha Highway.",
    },
    hkeTollNote: {
      zh: "青沙管制區是香港首條實施「易通行」的收費隧道，不設人手收費亭，由系統自動扣費。",
      en: "Tsing Sha Control Area was the first Hong Kong tunnel to adopt HKeToll. Tolls are collected automatically with no toll booths.",
    },
    alternativeRoutes: {
      zh: "青沙公路一般較獅隧暢通。如遇事故擠塞，往來沙田與九龍可改行獅子山隧道（HK$8）或城門隧道（HK$8）。",
      en: "Tsing Sha Highway is usually clearer than Lion Rock Tunnel. If an incident blocks traffic, divert via Lion Rock Tunnel (HK$8) or Shing Mun Tunnels (HK$8).",
    },
    siblingSlugs: ["lion-rock-tunnel", "tates-cairn-tunnel", "shing-mun-tunnels", "tai-lam-tunnel"],
    cameras: [
      { id: "TS105F", label: { zh: "沙田嶺隧道沙田入口", en: "Sha Tin Heights Tunnel - Sha Tin Side" } },
      { id: "TS104F", label: { zh: "青沙公路近荔枝角", en: "Tsing Sha Highway near Lai Chi Kok" } },
    ],
  },
  {
    slug: "central-kowloon-bypass",
    registryKey: "central_kowloon_bypass",
    isFree: false,
    color: "#ea580c",
    lengthKm: 8.1,
    speedLimitKmh: 80,
    shortName: { zh: "中九龍繞道", en: "Central Kowloon Bypass" },
    officialName: { zh: "中九龍繞道（六號幹線）", en: "Central Kowloon Bypass (Route 6)" },
    seoTitle: {
      zh: "中九龍繞道收費及即時路況 | HK$8 收費與油麻地、九龍灣快拍",
      en: "Central Kowloon Bypass tolls and live traffic | Flat $8 rate and cameras",
    },
    seoDescription: {
      zh: "查詢中九龍繞道 HK$8 劃一收費、往油麻地及九龍灣行車時間與交通快拍。",
      en: "Check Central Kowloon Bypass live traffic between Yau Ma Tei and Kowloon Bay, the flat HK$8 toll, journey times, and traffic cameras.",
    },
    h1: { zh: "中九龍繞道收費及即時路況", en: "Central Kowloon Bypass tolls and live traffic" },
    connectingRoads: {
      zh: "連接西九龍公路油麻地交匯處、啟德交匯處與九龍灣，並銜接茶果嶺及將軍澳藍田隧道。",
      en: "Links West Kowloon Highway at Yau Ma Tei Interchange with Kai Tak Interchange, Kowloon Bay, Cha Kwo Ling, and the Tseung Kwan O-Lam Tin Tunnel.",
    },
    hkeTollNote: {
      zh: "不設人手收費亭，由「易通行」自動扣費。未安裝車輛貼的車主須於 14 個工作天內透過「易通行」補交。",
      en: "HKeToll collects tolls automatically with no toll booths. Drivers without a vehicle tag must settle the toll online or at a convenience store within 14 business days.",
    },
    alternativeRoutes: {
      zh: "如油麻地或啟德出入口擠塞，往返東西九龍可改行免費的啟德隧道、加士居道天橋、界限街或龍翔道。",
      en: "When Yau Ma Tei or Kai Tak portals back up, cross Kowloon via the toll-free Kai Tak Tunnel, Gascoigne Road Flyover, Boundary Street, or Lung Cheung Road.",
    },
    siblingSlugs: ["western-harbour-crossing", "cross-harbour-tunnel", "eastern-harbour-crossing", "tseung-kwan-o-tunnel"],
    cameras: [
      { id: "CK001F", label: { zh: "中九龍繞道(油麻地段) 油麻地交匯處", en: "Central Kowloon Bypass (Yau Ma Tei Section) YAU MA TEI INTERCHANGE" } },
      { id: "CK002F", label: { zh: "中九龍繞道(油麻地段) 啟德交匯處", en: "Central Kowloon Bypass (Yau Ma Tei Section) KAI TAK INTERCHANGE" } },
      { id: "K703F", label: { zh: "中九龍繞道(九龍灣段)近啟德醫院", en: "Central Kowloon Bypass (Kowloon Bay Section) near Kai Tak Hospital" } },
      { id: "K911F", label: { zh: "西九龍公路油麻地北交匯處", en: "West Kowloon Hwy - Yau Ma Tei Interchange N" } },
    ],
  },
  {
    slug: "tseung-kwan-o-tunnel",
    registryKey: null,
    isFree: true,
    color: "#0284c7",
    lengthKm: 0.9,
    speedLimitKmh: 70,
    shortName: { zh: "將軍澳隧道", en: "Tseung Kwan O Tunnel" },
    officialName: { zh: "將軍澳隧道", en: "Tseung Kwan O Tunnel" },
    seoTitle: {
      zh: "將軍澳隧道即時路況 | HK$0 免費通行與交通快拍",
      en: "Tseung Kwan O Tunnel live traffic | Toll-free (HK$0) and cameras",
    },
    seoDescription: {
      zh: "將軍澳隧道所有車輛類型免費通行。查詢往觀塘及將軍澳行車時間、交通快拍與將藍隧道替代路線。",
      en: "Tseung Kwan O Tunnel is toll-free for all vehicles. Check live journey times toward Kwun Tong and Tseung Kwan O, traffic cameras, and the Tseung Kwan O-Lam Tin Tunnel alternative.",
    },
    h1: { zh: "將軍澳隧道即時路況（免費）", en: "Tseung Kwan O Tunnel live traffic (toll-free)" },
    connectingRoads: {
      zh: "連接將軍澳寶琳、坑口及將軍澳市中心與九龍觀塘及秀茂坪（將軍澳道）。",
      en: "Links Po Lam, Hang Hau, and Tseung Kwan O Town Centre with Kwun Tong and Sau Mau Ping via Tseung Kwan O Road.",
    },
    hkeTollNote: {
      zh: "自 2022 年 12 月 11 日起永久免費，所有車輛無須繳費，亦不經「易通行」收費。",
      en: "Permanently toll-free since 11 December 2022. All vehicles pass at HK$0 with no HKeToll charge.",
    },
    alternativeRoutes: {
      zh: "如往觀塘方向擠塞，可改行同樣免費的將軍澳藍田隧道（將藍隧道），直達茶果嶺、東隧及觀塘繞道。",
      en: "When westbound queues build up toward Kwun Tong, take the toll-free Tseung Kwan O-Lam Tin Tunnel to reach Cha Kwo Ling, the Eastern Harbour Crossing, and Kwun Tong Bypass.",
    },
    siblingSlugs: ["eastern-harbour-crossing", "tates-cairn-tunnel", "cross-harbour-tunnel"],
    cameras: [
      { id: "TK904F", label: { zh: "將軍澳隧道將軍澳入口", en: "Tseung Kwan O Tunnel - Tseung Kwan O Side" } },
      { id: "AID07104", label: { zh: "將軍澳隧道公路近將軍澳隧道入口 - 西行", en: "Tseung Kwan O Tunnel Road near Tseung Kwan O Tunnel Portal - Westbound" } },
      { id: "AID07229", label: { zh: "將軍澳隧道公路近將軍澳隧道入口 - 東行", en: "Tseung Kwan O Tunnel Road near Tseung Kwan O Tunnel Portal - Eastbound" } },
      { id: "AID07105", label: { zh: "將軍澳道近連德道 - 西行", en: "Tseung Kwan O Road near Lin Tak Road - Westbound" } },
      { id: "AID07106", label: { zh: "將軍澳道近將軍澳道變電站 - 西行", en: "Tseung Kwan O Road near Junk Bay Road Substation - Westbound" } },
      { id: "AID07228", label: { zh: "將軍澳道近翠屏南邨 - 東行", en: "Tseung Kwan O Road near Tsui Ping (South) Estate - Eastbound" } },
      { id: "K811F", label: { zh: "將軍澳道近翠屏南邨", en: "Tseung Kwan O Road near Tsui Ping South Estate" } },
      { id: "AID07230", label: { zh: "將軍澳隧道公路近寶康公園 - 東行", en: "Tseung Kwan O Tunnel Road near Po Hong Park - Eastbound" } },
    ],
    extraRoutes: [
      {
        direction: "toKowloon",
        speedLimitKmh: 70,
        indicators: [
          { loc: "N08", dest: "TKOT", approachMinutes: 2 },
          { loc: "N09", dest: "TKOT", approachMinutes: 2 },
          { loc: "N10", dest: "TKOT", approachMinutes: 2 },
        ],
        irnSegmentIds: ["101776"],
      },
      {
        direction: "toTseungKwanO",
        speedLimitKmh: 70,
        indicators: [],
        irnSegmentIds: ["101777"],
      },
    ],
  },
];

export const TUNNEL_DETAIL_BY_SLUG: Record<string, TunnelDetailConfig> = Object.fromEntries(
  TUNNEL_DETAILS.map((item) => [item.slug, item]),
);

export const TUNNEL_SLUG_BY_REGISTRY_KEY: Record<HKTunnelIdentifier, string> = {
  whc: "western-harbour-crossing",
  cht: "cross-harbour-tunnel",
  ehc: "eastern-harbour-crossing",
  tai_lam: "tai-lam-tunnel",
  tates_cairn: "tates-cairn-tunnel",
  aberdeen: "aberdeen-tunnel",
  shing_mun: "shing-mun-tunnels",
  lion_rock: "lion-rock-tunnel",
  eagles_nest: "eagles-nest-tunnel",
  central_kowloon_bypass: "central-kowloon-bypass",
};

export const FREE_GOVERNMENT_TUNNELS: FreeTunnelEntry[] = [
  {
    slug: "tseung-kwan-o-tunnel",
    name: { zh: "將軍澳隧道", en: "Tseung Kwan O Tunnel" },
    connectingRoads: { zh: "將軍澳至觀塘", en: "Tseung Kwan O to Kwun Tong" },
    note: { zh: "2022 年 12 月起免費，設即時路況及交通快拍。", en: "Free since December 2022. Live traffic and cameras are available." },
  },
  {
    name: { zh: "將軍澳藍田隧道", en: "Tseung Kwan O-Lam Tin Tunnel" },
    connectingRoads: { zh: "將軍澳至茶果嶺及東隧", en: "Tseung Kwan O to Cha Kwo Ling and the Eastern Harbour Crossing" },
    note: { zh: "將軍澳隧道的主要替代路線。", en: "Main alternative to the Tseung Kwan O Tunnel." },
  },
  {
    name: { zh: "啟德隧道", en: "Kai Tak Tunnel" },
    connectingRoads: { zh: "九龍灣至土瓜灣及紅磡", en: "Kowloon Bay to To Kwa Wan and Hung Hom" },
    note: { zh: "前稱機場隧道。", en: "Formerly the Airport Tunnel." },
  },
  {
    name: { zh: "長青隧道", en: "Cheung Ching Tunnel" },
    connectingRoads: { zh: "青衣至葵涌", en: "Tsing Yi to Kwai Chung" },
    note: { zh: "往來市區、機場及新界西北的主要隧道。", en: "Links Kowloon and Tsing Yi toward the airport and northwest New Territories." },
  },
  {
    name: { zh: "南灣隧道", en: "Nam Wan Tunnel" },
    connectingRoads: { zh: "昂船洲大橋至青衣", en: "Stonecutters Bridge to Tsing Yi" },
    note: { zh: "青沙公路往機場方向的路段。", en: "Part of Tsing Sha Highway toward the airport." },
  },
  {
    name: { zh: "中環及灣仔繞道隧道", en: "Central-Wan Chai Bypass Tunnel" },
    connectingRoads: { zh: "中環至北角", en: "Central to North Point" },
    note: { zh: "繞過中環及銅鑼灣地面道路。", en: "Bypasses busy streets in Central and Causeway Bay." },
  },
  {
    name: { zh: "屯門赤鱲角隧道", en: "Tuen Mun-Chek Lap Kok Tunnel" },
    connectingRoads: { zh: "屯門至機場及港珠澳大橋", en: "Tuen Mun to the airport and Hong Kong-Zhuhai-Macao Bridge" },
    note: { zh: "連接屯門與機場的海底隧道。", en: "Undersea tunnel between Tuen Mun and the airport." },
  },
  {
    name: { zh: "龍山隧道及長山隧道", en: "Lung Shan and Cheung Shan Tunnels" },
    connectingRoads: { zh: "粉嶺至香園圍口岸", en: "Fanling to Heung Yuen Wai border crossing" },
    note: { zh: "龍山隧道是香港最長的陸上行車隧道。", en: "Lung Shan Tunnel is Hong Kong's longest land road tunnel." },
  },
];

export const HUB_FAQ_ITEMS: FaqItem[] = [
  {
    question: {
      zh: "過渡時段如何計費？",
      en: "How do tolls change during a transition period?",
    },
    answer: {
      zh: "三條過海隧道及大欖隧道在過渡時段內，私家車收費每 2 分鐘遞增或遞減 HK$2，電單車則每 2 分鐘調整 HK$0.8（為私家車的 40%）。逐步轉價可避免車輛在轉時段前突然減速或加速。",
      en: "At the three cross-harbour tunnels and Tai Lam Tunnel, private car tolls step up or down by HK$2 every 2 minutes during transition periods. Motorcycle tolls change by HK$0.8 every 2 minutes, which is 40% of the private car rate. Gradual steps stop drivers from braking or speeding up right before a rate change.",
    },
  },
  {
    question: {
      zh: "過海的士隧道費收 HK$25 還是 HK$50？",
      en: "Is the cross-harbour taxi tunnel toll HK$25 or HK$50?",
    },
    answer: {
      zh: "西隧、紅隧及東隧的的士收費全日劃一 HK$25。乘客於過海的士站上車只需付單程 HK$25，於其他地點上車則須付去程及回程隧道費，合共 HK$50。",
      en: "All three cross-harbour tunnels charge taxis a flat HK$25 all day. If you board at a cross-harbour taxi stand, you pay the one-way HK$25 toll. If you board anywhere else, you pay both the outbound and return tolls, totaling HK$50.",
    },
  },
  {
    question: {
      zh: "未安裝「易通行」車輛貼如何補交？",
      en: "How do I pay HKeToll without a vehicle tag?",
    },
    answer: {
      zh: "車主須在駛經收費隧道後 14 個工作天內，透過「易通行」網站、手機應用程式或便利店補交隧道費。逾期須付首筆 HK$175 附加費；如於指定限期內仍未繳清，會再加徵 HK$350（合共 HK$525），並可能被檢控。",
      en: "Pay within 14 business days of crossing through the HKeToll website, mobile app, or a convenience store. Missing the deadline adds a HK$175 surcharge. Missing the second deadline adds another HK$350, bringing the total surcharge to HK$525, and may lead to prosecution.",
    },
  },
  {
    question: {
      zh: "星期六及公眾假期如何計費？",
      en: "How do tunnel tolls apply on Saturdays and public holidays?",
    },
    answer: {
      zh: "非公眾假期的星期六按平日收費表計算，設有繁忙、一般及非繁忙時段。公眾假期即使在星期一至六，一律按星期日及公眾假期收費表計算：三隧私家車收 HK$20 至 HK$25，大欖隧道全日劃一 HK$18。",
      en: "Saturdays follow the Monday to Saturday schedule with peak, regular, and off-peak rates, unless the Saturday is a public holiday. Public holidays follow the Sunday and public holiday schedule. On those days, private cars pay HK$20 to HK$25 at the three cross-harbour tunnels and a flat HK$18 all day at Tai Lam Tunnel.",
    },
  },
];

export function getTunnelPagePath(slug: string, lang: string): string {
  return lang === "zh" ? `/zh/hk-tunnels-tolls/${slug}/` : `/hk-tunnels-tolls/${slug}/`;
}

export function getHubPagePath(lang: string): string {
  return lang === "zh" ? "/zh/hk-tunnels-tolls/" : "/hk-tunnels-tolls/";
}
