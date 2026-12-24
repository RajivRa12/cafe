export const root = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const url = (path = "") =>
  root +
  "/" +
  (path ? path + "/" : "") +
  (process.env.NEXT_PUBLIC_EXPORT === "1" ? "index.html" : "");
export const image = (id: string) =>
  id.startsWith("data:") ? id : root + "/photos/" + id + ".webp";
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
export const uid = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
export const categories = [
  "Signature Coffee",
  "Cold Coffee & Beverages",
  "Breakfast & Brunch",
  "Main Course",
  "Desserts",
];
export const nav = [
  ["home", "Home"],
  ["story", "Our Story"],
  ["menu", "Menu"],
  ["experience", "Experience"],
  ["gallery", "Gallery"],
  ["contact", "Contact"],
];
export const galleries = [
  "Interiors",
  "Coffee",
  "Kitchen",
  "Desserts",
  "People",
];
export const events = [
  "Birthday celebration",
  "Private gathering",
  "Corporate meetup",
  "Coffee workshop",
  "Special occasion",
];
export const settings = {
  address: "",
  phone: "",
  email: "",
  whatsapp: "",
  instagram: "",
  map: "",
  opens: "08:00",
  closes: "22:00",
  seating: "No preference,Window table,Indoor lounge,Outdoor terrace",
};
export type Settings = typeof settings;
export type Item = {
  id: string;
  name: string;
  price: number;
  category: string;
  desc: string;
  pic: string;
  veg: boolean;
  available: boolean;
  temperature: boolean;
};
export type Photo = { id: string; name: string; category: string; pic: string };
export type Line = {
  id: string;
  product: string;
  qty: number;
  options: string[];
  extra: number;
};
export type Bought = Line & { name: string; price: number };
export type Entry = {
  id: string;
  created: number;
  name: string;
  phone: string;
  email: string;
  notes: string;
  status: string;
  sample?: boolean;
};
export type Order = Entry & { lines: Bought[]; total: number; mode: string };
export type Booking = Entry & {
  date: string;
  time: string;
  guests: number;
  seat: string;
  occasion: string;
};
export type Enquiry = Entry & { kind: string };
export type Data = {
  items: Item[];
  photos: Photo[];
  cart: Line[];
  orders: Order[];
  bookings: Booking[];
  enquiries: Enquiry[];
  settings: Settings;
};
const dishes: [string, number, string][] = [
  [
    "Espresso",
    149,
    "A short, intense shot with golden crema and a cocoa finish.",
  ],
  ["Cappuccino", 199, "Equal parts espresso, steamed milk and airy foam."],
  [
    "Café Latte",
    219,
    "A double shot folded into silky milk, finished with fine microfoam.",
  ],
  [
    "Caramel Macchiato",
    259,
    "Espresso layered over vanilla milk with a ribbon of caramel.",
  ],
  ["Mocha", 249, "Dark chocolate, espresso and a cloud of whipped cream."],
  [
    "Spanish Latte",
    279,
    "Rich espresso and condensed milk with a smooth, sweet finish.",
  ],
  [
    "Classic Cold Coffee",
    229,
    "Chilled coffee blended to a light, frothy finish.",
  ],
  [
    "Cold Brew",
    249,
    "Slow-steeped coffee poured over ice, smooth and gently sweet.",
  ],
  [
    "Iced Latte",
    239,
    "Fresh espresso swirling through cold milk and clear ice.",
  ],
  [
    "Chocolate Frappe",
    289,
    "Iced cocoa and coffee blended with cream and chocolate sauce.",
  ],
  [
    "Matcha Latte",
    299,
    "Whisked green tea and cold milk with a grassy, mellow finish.",
  ],
  [
    "Butter Croissant",
    179,
    "A golden, flaky shell around a soft, butter-layered centre.",
  ],
  [
    "Avocado Toast",
    329,
    "Smashed avocado, cherry tomatoes and microgreens on sourdough.",
  ],
  [
    "Pancakes",
    299,
    "Fluffy pancakes stacked with berries, butter and maple syrup.",
  ],
  [
    "French Toast",
    279,
    "Brioche dipped in vanilla custard and topped with fresh berries.",
  ],
  [
    "Alfredo Pasta",
    349,
    "Fettuccine tossed in a creamy garlic and parmesan sauce.",
  ],
  [
    "Arrabbiata Pasta",
    329,
    "Penne, slow-cooked tomatoes, red chilli and fresh basil.",
  ],
  [
    "Grilled Sandwich",
    249,
    "Roasted vegetables and melted cheese between crisp, grilled slices.",
  ],
  [
    "Margherita Pizza",
    399,
    "A blistered crust topped with tomato, mozzarella and basil.",
  ],
  [
    "Gourmet Burger",
    349,
    "A crisp vegetable patty, cheese, tomato and house sauce on sesame bread.",
  ],
  [
    "Belgian Chocolate Brownie",
    229,
    "A fudgy dark chocolate square with vanilla ice cream and warm ganache.",
  ],
  [
    "Classic Cheesecake",
    279,
    "Silky baked cheesecake on a biscuit base, finished with fresh berries.",
  ],
  [
    "Tiramisu",
    299,
    "Espresso-soaked sponge, mascarpone and a dusting of cocoa.",
  ],
  [
    "Chocolate Lava Cake",
    259,
    "A soft chocolate cake with a warm, molten centre.",
  ],
];
const gallery: [string, string, number][] = [
  ["room", "The coffee bar at first light", 0],
  ["food5", "Spanish latte", 1],
  ["food11", "Croissant layers", 2],
  ["friends", "Brunch with friends", 4],
  ["pour", "Hand-poured latte art", 1],
  ["food20", "Warm Belgian chocolate brownie", 3],
  ["corner", "A table by the window", 0],
  ["food18", "Margherita pizza", 2],
  ["date", "Coffee for two", 4],
  ["food22", "Tiramisu", 3],
  ["espresso", "A double shot", 1],
  ["work", "Afternoons by the window", 0],
];
export const initial: Data = {
  settings,
  cart: [],
  orders: [],
  bookings: [],
  enquiries: [],
  items: dishes.map(([name, price, desc], i) => ({
    name,
    price,
    desc,
    id: "food" + i,
    pic: "food" + i,
    category: categories[i < 6 ? 0 : i < 11 ? 1 : i < 15 ? 2 : i < 20 ? 3 : 4],
    veg: i < 11 || [12, 16, 17, 18, 19].includes(i),
    temperature: [1, 2, 3, 4, 5, 10].includes(i),
    available: true,
  })),
  photos: gallery.map(([pic, name, g]) => ({
    pic,
    id: pic,
    name,
    category: galleries[g],
  })),
};
export const orderStates = [
  "Received",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];
export const bookingStates = [
  "Requested",
  "Confirmed",
  "Seated",
  "Declined",
  "Cancelled",
];
export const dateIST = (n = Date.now()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(n);
export const pretty = (s: string) =>
  new Date(s + "T12:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export function clock(t: string) {
  let [h, m] = t.split(":");
  return (+h % 12 || 12) + ":" + m + (+h < 12 ? " AM" : " PM");
}
export const hours = (s: Settings) => clock(s.opens) + " – " + clock(s.closes);
export function times(date: string, s: Settings) {
  const a: string[] = [];
  if (!date || date < dateIST()) return a;
  const [h, m] = s.opens.split(":").map(Number);
  for (let i = h * 60 + m; i < 1440; i += 30) {
    const t =
      String(Math.floor(i / 60)).padStart(2, "0") +
      ":" +
      String(i % 60).padStart(2, "0");
    if (t >= s.closes) break;
    if (Date.parse(date + "T" + t + ":00+05:30") > Date.now()) a.push(t);
  }
  return a;
}
export function entry(form: HTMLFormElement, status: string): Entry {
  const f = new FormData(form);
  const field = (k: string) => String(f.get(k) || "").trim();
  return {
    id: uid(),
    name: field("name"),
    phone: field("phone"),
    email: field("email"),
    notes: field("notes"),
    created: Date.now(),
    status,
  };
}
export const additions: [string, number][][] = [
  [
    ["Extra espresso shot", 49],
    ["Oat milk", 59],
    ["Caramel drizzle", 29],
  ],
  [
    ["Oat milk", 59],
    ["Vanilla syrup", 39],
    ["Whipped cream", 39],
  ],
  [
    ["Extra butter", 25],
    ["Fresh fruit", 65],
  ],
  [
    ["Extra cheese", 59],
    ["Chilli flakes", 15],
  ],
  [
    ["Vanilla ice cream", 69],
    ["Chocolate drizzle", 35],
  ],
];
export function total(lines: Bought[]) {
  return lines.reduce((sum, l) => sum + (l.price + l.extra) * l.qty, 0);
}
export function quote(d: Data) {
  return d.cart.flatMap((l) => {
    const p = d.items.find((item) => item.id === l.product && item.available);
    return p ? [{ ...l, name: p.name, price: p.price }] : [];
  });
}
