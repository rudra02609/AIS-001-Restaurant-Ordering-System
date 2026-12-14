import type { SeedCategory } from "./types";

export const demoAddOns = [
  { name: "Extra Chutney", price: 15 },
  { name: "Extra Fafda", price: 30 },
  { name: "Extra Jalebi", price: 30 },
  { name: "Extra Rotli", price: 15 },
  { name: "Extra Rice", price: 40 },
  { name: "Raita", price: 30 },
  { name: "Papad", price: 15 },
  { name: "Extra Butter", price: 20 },
];

export const menuSeed: SeedCategory[] = [
  {
    name: "Gujarati Nasta", slug: "gujarati-nasta", sortOrder: 1,
    description: "Classic Gujarati farsan and breakfast favourites.",
    items: [
      { name: "Fafda-Jalebi", slug: "fafda-jalebi", price: 120, popular: true, description: "Crisp fafda served with sweet jalebi and chutney.", variants: [{ name: "Half", priceDelta: -50 }, { name: "Full", priceDelta: 0, isDefault: true }], addOns: ["Extra Fafda", "Extra Jalebi", "Extra Chutney"] },
      { name: "Khaman", slug: "khaman", price: 60, popular: true, description: "Soft steamed gram flour dhokla with mustard tempering.", addOns: ["Extra Chutney"] },
      { name: "Nylon Khaman", slug: "nylon-khaman", price: 70, description: "Extra soft nylon khaman with green chutney.", addOns: ["Extra Chutney"] },
      { name: "Khandvi", slug: "khandvi", price: 80, description: "Delicate rolled gram flour bites with coconut and coriander." },
    ],
  },
  {
    name: "Breakfast", slug: "breakfast", sortOrder: 2,
    description: "Fresh morning plates made to order.",
    items: [
      { name: "Thepla", slug: "thepla", price: 50, description: "Soft fenugreek flatbread served with curd and pickle.", variants: [{ name: "Half", priceDelta: -20 }, { name: "Full", priceDelta: 0, isDefault: true }] },
      { name: "Methi Thepla", slug: "methi-thepla", price: 60, description: "Fenugreek-rich thepla with a hint of spice." },
      { name: "Poha", slug: "poha", price: 45, description: "Flattened rice with peanuts, curry leaves and lemon." },
      { name: "Masala Puri", slug: "masala-puri", price: 70, description: "Spiced deep-fried puris served hot.", addOns: ["Extra Chutney"] },
    ],
  },
  {
    name: "Snacks", slug: "snacks", sortOrder: 3,
    description: "Evening snacks and street-food classics.",
    items: [
      { name: "Samosa", slug: "samosa", price: 25, popular: true, description: "Crisp pastry filled with spiced potato and peas.", addOns: ["Extra Chutney", "Raita"] },
      { name: "Kachori", slug: "kachori", price: 30, description: "Flaky kachori with a savoury lentil filling.", addOns: ["Raita"] },
      { name: "Dabeli", slug: "dabeli", price: 40, popular: true, description: "Kutchi dabeli with potato, chutney and pomegranate.", variants: [{ name: "Single", priceDelta: 0, isDefault: true }, { name: "Double", priceDelta: 35 }], addOns: ["Extra Chutney", "Extra Butter"] },
      { name: "Vada Pav", slug: "vada-pav", price: 35, description: "Mumbai-style vada pav with spicy chutney.", variants: [{ name: "Single", priceDelta: 0, isDefault: true }, { name: "Double", priceDelta: 30 }], addOns: ["Extra Chutney", "Extra Butter"] },
    ],
  },
  {
    name: "Meals", slug: "meals", sortOrder: 4,
    description: "Complete Gujarati thali meals.",
    items: [
      { name: "Gujarati Thali", slug: "gujarati-thali", price: 280, popular: true, description: "Rotli, rice, dal, sabzi, farsan, salad, pickle and sweet.", variants: [{ name: "Regular", priceDelta: 0, isDefault: true }, { name: "Large", priceDelta: 60 }], addOns: ["Extra Rotli", "Extra Rice", "Raita", "Papad"] },
      { name: "Mini Gujarati Thali", slug: "mini-gujarati-thali", price: 180, description: "A smaller thali with the essential Gujarati favourites." },
      { name: "Kathiyawadi Thali", slug: "kathiyawadi-thali", price: 320, description: "Spicy Kathiyawadi thali with bajra rotlo and sev tameta.", variants: [{ name: "Regular", priceDelta: 0, isDefault: true }, { name: "Large", priceDelta: 60 }], addOns: ["Extra Rotli", "Extra Rice", "Raita"] },
    ],
  },
  {
    name: "Drinks", slug: "drinks", sortOrder: 5,
    description: "Cooling Gujarat-style beverages.",
    items: [
      { name: "Chaas", slug: "chaas", price: 30, description: "Light spiced buttermilk.", variants: [{ name: "Glass", priceDelta: 0, isDefault: true }, { name: "Large", priceDelta: 15 }] },
      { name: "Masala Chaas", slug: "masala-chaas", price: 40, description: "Buttermilk with roasted cumin and mint.", variants: [{ name: "Glass", priceDelta: 0, isDefault: true }, { name: "Large", priceDelta: 15 }] },
      { name: "Lassi", slug: "lassi", price: 60, popular: true, description: "Thick sweet lassi topped with a little butter.", variants: [{ name: "Regular", priceDelta: 0, isDefault: true }, { name: "Large", priceDelta: 30 }], addOns: ["Extra Butter"] },
      { name: "Tea", slug: "tea", price: 20, description: "Fresh Indian masala tea." },
    ],
  },
  {
    name: "Sweets", slug: "sweets", sortOrder: 6,
    description: "Traditional Gujarati mithai.",
    items: [
      { name: "Shrikhand", slug: "shrikhand", price: 80, description: "Saffron-cardamom sweetened hung curd.", variants: [{ name: "250g", priceDelta: 0, isDefault: true }, { name: "500g", priceDelta: 70 }] },
      { name: "Gulab Jamun", slug: "gulab-jamun", price: 60, description: "Soft milk dumplings in warm sugar syrup.", variants: [{ name: "4 pcs", priceDelta: 0, isDefault: true }, { name: "8 pcs", priceDelta: 50 }] },
      { name: "Mohanthal", slug: "mohanthal", price: 90, description: "Rich gram flour and ghee mithai.", variants: [{ name: "250g", priceDelta: 0, isDefault: true }, { name: "500g", priceDelta: 80 }] },
    ],
  },
];
