export type SeedVariant = { name: string; priceDelta: number; isDefault?: boolean };

export type SeedItem = {
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  popular?: boolean;
  variants?: SeedVariant[];
  addOns?: string[];
};

export type SeedCategory = {
  name: string;
  slug: string;
  description: string;
  image: string;
  sortOrder: number;
  items: SeedItem[];
};
