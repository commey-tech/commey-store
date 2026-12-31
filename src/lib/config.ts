/** Store-wide constants. Anything the owner edits day to day lives in the database (Admin > Settings). */
export const SITE = {
  name: "COMMEY STORE",
  description:
    "Footwear, clothing and accessories in a considered palette. Delivered across Ghana, priced in cedis.",
  url: (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  currency: "GHS",
  country: "GH",
} as const;

/** Countries the checkout accepts. Add an entry plus matching delivery zones to open a new market. */
export const COUNTRIES = [{ code: "GH", name: "Ghana", currency: "GHS" }] as const;

export type Collection = { slug: string; name: string; line: string; image: string; focus?: string };

export const COLLECTIONS: Collection[] = [
  {
    slug: "harmattan",
    name: "Harmattan",
    line: "Knits, quilting and coats for the dry-wind months and colder cities.",
    image: "https://images.unsplash.com/photo-1788909176149-3c31e90e0923",
    focus: "50% 30%",
  },
  {
    slug: "sunday-best",
    name: "Sunday Best",
    line: "Polished leather, pressed shirting and trousers that hold a crease.",
    image: "https://images.unsplash.com/photo-1754485115876-9221149ccc19",
    focus: "50% 25%",
  },
  {
    slug: "court",
    name: "Court",
    line: "Heavy jersey and cushioned soles, for the game and the walk home.",
    image: "https://images.unsplash.com/photo-1775836214306-6a9bc4a464d6",
    focus: "50% 30%",
  },
  {
    slug: "foundation",
    name: "Foundation",
    line: "The plain pieces everything else is worn with.",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
    focus: "50% 40%",
  },
];

/** Shared colour palette so that filtering by colour stays consistent across the catalogue. */
export const COLOURS: Record<string, string> = {
  Black: "#141414",
  White: "#FFFFFF",
  Cream: "#EFE7D6",
  Beige: "#CDB99A",
  Tan: "#B98352",
  Brown: "#5E3A26",
  Rust: "#A85A3C",
  Grey: "#9A9A98",
  Charcoal: "#3E3F41",
  Navy: "#1F2A44",
  Blue: "#4E6E95",
  Green: "#4A5A44",
  Red: "#9E2B25",
  Orange: "#DB7A2B",
  Gold: "#C6A15B",
  Multi: "conic-gradient(#1F2A44,#A85A3C,#EFE7D6,#4A5A44,#1F2A44)",
};

export const GENDERS = ["men", "women", "unisex"] as const;
export type Gender = (typeof GENDERS)[number];
