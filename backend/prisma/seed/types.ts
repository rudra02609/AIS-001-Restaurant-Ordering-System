export type SeedVariant = { name: string; priceDelta: number; isDefault?: boolean };

export type SeedItem = {
  name: string;
  slug: string;
  description: string;
  price: number;
  popular?: boolean;
  variants?: SeedVariant[];
  addOns?: string[];
};

export type SeedCategory = {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  items: SeedItem[];
};
