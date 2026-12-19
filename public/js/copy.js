export const KINDS = {
  food: {
    label: "Food",
    headline: "Saturday cinnamon rolls",
    details: "Fresh tray at open. While they last.",
    hours: "Sat 8am to 1pm",
    price: "$4",
    cta: "Stop by this weekend",
  },
  service: {
    label: "Home service",
    headline: "This week: porch and panel checks",
    details: "Newport News homes. Message to hold a time.",
    hours: "Weekdays after 4pm",
    price: "Free estimate",
    cta: "Message to book",
  },
  shop: {
    label: "Shop",
    headline: "New pieces on the counter",
    details: "Small batch. Come see them in person.",
    hours: "Thu to Sat, noon to 6pm",
    price: "From $18",
    cta: "Stop in this week",
  },
  hustle: {
    label: "Side hustle",
    headline: "Two booking spots left",
    details: "Local pickup or a short visit. This week only.",
    hours: "Evenings and Saturday",
    price: "Ask for the week rate",
    cta: "Message to claim a spot",
  },
  event: {
    label: "Event",
    headline: "Sunday market table",
    details: "Find us with the local makers. Bring a friend.",
    hours: "Sunday 11am to 3pm",
    price: "Free to walk through",
    cta: "Come by Sunday",
  },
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

export function kindInfo(kind) {
  return KINDS[kind] || KINDS.food;
}

export function cardSummary(state = {}) {
  const business = String(state.business || "Your Newport News shop").trim();
  const neighborhood = String(state.neighborhood || "Newport News").trim();
  const headline = String(state.headline || "This week's post").trim();
  const hours = String(state.hours || "").trim();
  const price = String(state.price || "").trim();
  const bits = [`${business} in ${neighborhood}: ${headline}.`];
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
