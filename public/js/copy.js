export const KINDS = {
  food: { label: "Food" },
  service: { label: "Home service" },
  shop: { label: "Shop" },
  hustle: { label: "Side hustle" },
  event: { label: "Event" },
};

export const NEIGHBORHOODS = [
  "Hilton Village",
  "City Center",
  "Oyster Point",
  "Denbigh",
  "Port Warwick",
  "Jefferson Avenue",
  "Warwick",
  "Downtown",
  "Lee Hall",
  "Other 757",
];

export const WEEKLY_PRESETS = [
  {
    id: "special",
    label: "Weekend special",
    headline: "Weekend special",
    details: "Made fresh. Here while it lasts.",
    hours: "Sat and Sun, 9am to 2pm",
    price: "Ask at the counter",
    cta: "Stop by this weekend",
  },
  {
    id: "hours",
    label: "Hours update",
    headline: "New hours this week",
    details: "Same place. Updated times below.",
    hours: "Tue to Sat, 10am to 6pm",
    price: "Same prices",
    cta: "Save this for later",
  },
  {
    id: "booking",
    label: "Now booking",
    headline: "Booking this week",
    details: "A few times are open. Message to hold one.",
    hours: "Evenings and Saturday",
    price: "Ask for the week rate",
    cta: "Message to book",
  },
  {
    id: "event",
    label: "Event this week",
    headline: "This week in Newport News",
    details: "Come by, say hello, and bring someone with you.",
    hours: "Sunday 11am to 3pm",
    price: "Free to walk through",
    cta: "See you there",
  },
];

export function cardSummary(state = {}) {
  const business = String(state.business || "").trim() || "Your business here";
  const neighborhood = String(state.neighborhood || "").trim();
  const headline = String(state.headline || "").trim() || "This week's headline";
  const hours = String(state.hours || "").trim();
  const price = String(state.price || "").trim();
  const bits = [neighborhood ? `${business} in ${neighborhood}: ${headline}.` : `${business}: ${headline}.`];
  if (hours) bits.push(`Hours: ${hours}.`);
  if (price) bits.push(`Price: ${price}.`);
  return bits.join(" ");
}

export function missingFields(state = {}) {
  const missing = [];
  if (!String(state.business || "").trim()) missing.push("business name");
  if (!String(state.headline || "").trim()) missing.push("this week's headline");
  if (!String(state.hours || "").trim()) missing.push("hours");
  return missing;
}
