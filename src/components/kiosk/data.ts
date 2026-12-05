export type Product = {
  id: string;
  brand: string;
  name: string;
  volume: string;
  price: number;
  hue: number;
  shape: "bottle" | "jar" | "tube" | "dropper" | "compact";
  pairs: string[];
};

export const PRODUCTS: Product[] = [
  { id: "p1", brand: "Mixit", name: "Сыворотка с ниацинамидом", volume: "30 мл", price: 1290, hue: 85, shape: "dropper", pairs: ["p2", "p6"] },
  { id: "p2", brand: "Vivienne Sabó", name: "Увлажняющий крем для лица", volume: "50 мл", price: 1890, hue: 150, shape: "jar", pairs: ["p1", "p8"] },
  { id: "p3", brand: "Estel", name: "Шампунь для блеска волос", volume: "250 мл", price: 690, hue: 30, shape: "bottle", pairs: ["p4"] },
  { id: "p4", brand: "Estel", name: "Маска‑кондиционер", volume: "200 мл", price: 790, hue: 20, shape: "tube", pairs: ["p3"] },
  { id: "p5", brand: "Influence", name: "Тушь для объёма ресниц", volume: "10 мл", price: 590, hue: 350, shape: "tube", pairs: ["p7"] },
  { id: "p6", brand: "Natura Siberica", name: "Тоник с экстрактом облепихи", volume: "200 мл", price: 540, hue: 60, shape: "bottle", pairs: ["p1", "p2"] },
  { id: "p7", brand: "Stellary", name: "Хайлайтер «Золотой час»", volume: "8 г", price: 890, hue: 75, shape: "compact", pairs: ["p5"] },
  { id: "p8", brand: "Art&Fact", name: "Солнцезащитный флюид SPF 50", volume: "50 мл", price: 1490, hue: 200, shape: "tube", pairs: ["p2"] },
  { id: "p9", brand: "Gold Apple", name: "Парфюмерная вода «Ночной сад»", volume: "50 мл", price: 4990, hue: 300, shape: "bottle", pairs: ["p7"] },
];

export const byId = (id: string) => PRODUCTS.find((p) => p.id === id);

export const BAGS = [
  { id: "none", title: "Без пакета", note: "Спасибо, что бережёте природу", price: 0 },
  { id: "paper", title: "Бумажный пакет", note: "Крафт, выдерживает до 5 кг", price: 15 },
  { id: "shopper", title: "Фирменный шопер", note: "Хлопок, золотой логотип", price: 299 },
] as const;
export type BagId = (typeof BAGS)[number]["id"];

export const SAMPLES = [
  { id: "s1", name: "Мини‑крем для рук", hue: 140 },
  { id: "s2", name: "Пробник парфюма", hue: 310 },
  { id: "s3", name: "Тканевая маска", hue: 80 },
];

export const GIFT_THRESHOLD = 3000;
export const NEXT_TIER = { name: "Gold", spend: 15000, current: 11200 };
export const LOYALTY = { name: "Анна", points: 840, tier: "Silver" };

export const rub = (n: number) => `${n.toLocaleString("ru-RU")} ₽`;
