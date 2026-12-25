// "note" says what the account is. An empty url means the company link isn't confirmed yet.
export const OFFICIAL_ACCOUNTS = [
  { id: "tiktok", label: "TikTok", handle: "@naserllc", url: "https://www.tiktok.com/@naserllc", note: "Official company account" },
  { id: "instagram", label: "Instagram", handle: "@officalnaserllc", url: "https://www.instagram.com/officalnaserllc/", note: "Official company account" },
  { id: "discord", label: "Discord", handle: "NASER HQ", url: "https://discord.gg/CYS5uqkunY", note: "Community server" },
  { id: "youtube", label: "YouTube", handle: "NASER", url: "https://www.youtube.com/channel/UCVawmLsFkTyLfxbjST-pdzg", note: "Connected channel", onDiscord: true },
  { id: "twitch", label: "Twitch", handle: "devnaser", url: "https://www.twitch.tv/devnaser", note: "Existing NASER channel" },
  { id: "whatsapp", label: "WhatsApp", handle: "Naser LLC group", url: "https://chat.whatsapp.com/CUUWFrCEREcHy4JGbEMTDf", note: "Community group" },
  { id: "facebook", label: "Facebook", handle: "Naser LLC", url: "", note: "Company page link pending confirmation" },
  { id: "nextdoor", label: "Nextdoor", handle: "Naser LLC", url: "", note: "Company page link pending confirmation" },
  { id: "google", label: "Google", handle: "Naser LLC", url: "", note: "Business profile link pending confirmation" }
];
// The profile at /u/naser. onDiscord, here and above, means the account showed a check under Connections
// on Naser's own Discord profile on December 25, 2026. Set it only after looking there.
export const PROFILE = {
  name: "Naser",
  username: "dev.naser",
  tagline: "He/Him/Dev",
  status: "Building Hospital Siege",
  onDiscordSince: "Nov 19, 2023",
  sites: [
    { id: "site", label: "Website", handle: "naser.trade", url: "https://naser.trade/", onDiscord: true },
    { id: "site", label: "Website", handle: "www.naser.trade", url: "https://www.naser.trade/", onDiscord: true }
  ],
  // Naser's own accounts. They are not Naser LLC company accounts, so /verify does not list them.
  personal: [
    { id: "x", label: "X", handle: "@devnaserhim", url: "https://x.com/devnaserhim", note: "Personal account", onDiscord: true },
    { id: "github", label: "GitHub", handle: "RobloxDesigner", url: "https://github.com/RobloxDesigner", note: "Code", onDiscord: true },
    { id: "roblox", label: "Roblox", handle: "DeveloperNaser", url: "https://www.roblox.com/users/9781784676/profile", note: "Developer account", onDiscord: true },
    { id: "roblox", label: "Roblox", handle: "developernaseroff", url: "https://www.roblox.com/users/12112963968/profile", note: "Second account", onDiscord: true }
  ]
};
export const COMPANY = {
  name: "Naser LLC",
  state: "Virginia",
  registeredOn: "December 2, 2026",
  registrar: "Virginia State Corporation Commission",
  registryUrl: "https://cis.scc.virginia.gov/",
  city: "Newport News, Virginia",
  // Filled from SUPPORT_PHONE by configure(). This repository is public, so the number stays out of it.
  phone: "",
  phoneHref: "",
  website: "naser.trade",
  hours: "Monday to Friday, open 24 hours"
};
export function configure(env) {
  const phone = String(env?.SUPPORT_PHONE || "").trim().slice(0, 30);
  const digits = phone.replace(/\D/g, "");
  COMPANY.phone = digits.length >= 10 ? phone : "";
  COMPANY.phoneHref = COMPANY.phone ? "tel:+" + (digits.length === 10 ? "1" : "") + digits : "";
}
export const NOT_AFFILIATED = ["NASER, LLC of Gladys, Virginia", "Naser Legal LLC (Chicago)", "NASER Global, LLC (Florida)"];
export const OWNER_BADGES = [
  { id: "owner", label: "Owner \xB7 Verified staff", detail: "Runs naser.trade and NASER HQ for Naser LLC." },
  { id: "llc", label: "Naser LLC \xB7 Registered in Virginia", detail: "Certificate of organization effective December 2, 2026, Virginia State Corporation Commission." },
  { id: "nextdoor", label: "Nextdoor verified business", detail: "Naser LLC's Nextdoor business page shows the verified checkmark." }
];
export const AREAS = [
  { path: "/", name: "home", label: "Home feed" },
  { path: "/hq/announcements", name: "announcements", label: "Announcements" },
  { path: "/directory", name: "local-businesses", label: "Local businesses" },
  { path: "/hq/map", name: "world-map", label: "World business map" },
  { path: "/directory/promote", name: "sponsor-a-business", label: "Sponsor a business" },
  { path: "/directory/quests", name: "sponsored-quests", label: "Sponsored quests" },
  { path: "/hq/verified", name: "verified-members", label: "Verified members" },
  { path: "/hq/messages", name: "messages", label: "Messages" },
  { path: "/hq/dashboard", name: "my-business", label: "My business dashboard" }
];
export const HUB_LINKS = [
  { href: "/u/naser", label: "Official profile" },
  { href: "/home", label: "Naser Hub" },
  { href: "/home#profile", label: "Build your page" },
  { href: "/guide", label: "Guide" },
  { href: "/report", label: "Support" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refunds", label: "Refunds" }
];
export const SQUARE_PLANS = [
  { label: "$100 a week", detail: "Billed weekly until canceled.", url: "https://square.link/u/KCKtcCzr" },
  { label: "$200 a month", detail: "Billed monthly until canceled.", url: "https://square.link/u/KZCrZbR3" }
];
const AREA_COORDS = {
  "hilton village": [37.0326, -76.4669],
  "city center": [37.0893, -76.4793],
  "warwick boulevard": [37.0701, -76.4931],
  "jefferson avenue": [37.1005, -76.5003],
  denbigh: [37.134, -76.548],
  "huntington park": [37.0099, -76.456],
  "newport news": [37.0871, -76.473]
};
export function coordsFor(listing2) {
  const key = String(listing2.neighborhood || listing2.city || "newport news").toLowerCase().trim();
  const base = AREA_COORDS[key] || AREA_COORDS["newport news"];
  let h = 0;
  for (const c of String(listing2.id)) h = h * 31 + c.charCodeAt(0) >>> 0;
  const dLat = (h % 1e3 / 1e3 - 0.5) * 0.012;
  const dLng = ((h >>> 10) % 1e3 / 1e3 - 0.5) * 0.012;
  return [Number((base[0] + dLat).toFixed(5)), Number((base[1] + dLng).toFixed(5))];
}
export const QUEST_AD = {
  price: "$100",
  billing: "One time. No subscription.",
  days: 7,
  checkoutUrl: "",
  tasks: [
    "Visit your business page on NASER HQ",
    "Visit your website",
    "Follow one of your social accounts",
    "Watch one of your videos",
    "Stop by your shop in person"
  ]
};
export const ACTIVE_QUESTS = [];
