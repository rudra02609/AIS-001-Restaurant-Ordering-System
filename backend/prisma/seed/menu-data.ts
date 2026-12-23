import type { SeedCategory } from "./types";

/** Add-ons offered by the kitchen. Names are unique and referenced by items below. */
export const demoAddOns = [
  { name: "Extra rotli", price: 25 },
  { name: "Masala Chaas", price: 59 },
  { name: "Extra Sweet", price: 49 },
  { name: "Extra Puri", price: 29 },
];

const thaliAddOns = ["Extra rotli", "Masala Chaas", "Extra Sweet", "Extra Puri"];

/**
 * The restaurant menu as presented by the storefront design.
 * Names, slugs, prices, descriptions and images mirror `frontend/src/data/menu.js`
 * so that the API, the storefront and the design reference all agree.
 */
export const menuSeed: SeedCategory[] = [
  {
    name: "Gujarati Nasta", slug: "gujarati-nasta", sortOrder: 1,
    description: "Crisp, steamed and always shared.",
    image: "/images/cat-gujarati-nasta.jpg",
    items: [
      { name: "Fafda-Jalebi", slug: "fafda-jalebi", price: 169, popular: true, description: "Crisp gram-flour ribbons with warm jalebi.", image: "/images/dish-fafda-jalebi.jpg" },
      { name: "White Dhokla", slug: "white-dhokla", price: 129, description: "Steamed gram-flour squares with a tangy tempering.", image: "/images/dish-white-dhokla.jpg" },
      { name: "Nylon Khaman", slug: "nylon-khaman", price: 139, description: "Extra-light, airy khaman with a hint of lemon.", image: "/images/dish-nylon-khaman.jpg" },
      { name: "Khandvi", slug: "khandvi", price: 149, popular: true, description: "Silky gram-flour rolls with mustard and coconut.", image: "/images/dish-khandvi.jpg" },
    ],
  },
  {
    name: "Breakfast", slug: "breakfast", sortOrder: 2,
    description: "Griddle-fresh and made to order.",
    image: "/images/cat-breakfast.jpg",
    items: [
      { name: "Masala Thepla", slug: "masala-thepla", price: 109, description: "Soft whole-wheat flatbread with pickle.", image: "/images/dish-masala-thepla.jpg" },
      { name: "Methi Thepla", slug: "methi-thepla", price: 129, popular: true, description: "Fenugreek flatbreads with cool curd.", image: "/images/dish-methi-thepla.jpg" },
      { name: "Poha", slug: "poha", price: 99, description: "Lemon-bright flattened rice with peanuts.", image: "/images/dish-poha.jpg" },
      { name: "Masala Puri", slug: "masala-puri", price: 139, description: "Spiced wheat puris with a side of potato shaak.", image: "/images/dish-masala-puri.jpg" },
    ],
  },
  {
    name: "Snacks", slug: "snacks", sortOrder: 3,
    description: "The in-between bites worth waiting for.",
    image: "/images/cat-snacks.jpg",
    items: [
      { name: "Samosa", slug: "samosa", price: 99, description: "Golden pastry with spiced potato and peas.", image: "/images/dish-samosa.jpg" },
      { name: "Kachori", slug: "kachori", price: 109, description: "Flaky pastry filled with spiced lentils.", image: "/images/dish-kachori.jpg" },
      { name: "Dabeli", slug: "dabeli", price: 99, popular: true, description: "Kutchi-style potato bun with peanuts and chutney.", image: "/images/dish-dabeli.jpg" },
      { name: "Vada Pav", slug: "vada-pav", price: 99, description: "Potato fritter in a soft bun with garlic chutney.", image: "/images/dish-vada-pav.jpg" },
    ],
  },
  {
    name: "Meals", slug: "meals", sortOrder: 4,
    description: "Thalis built around the season.",
    image: "/images/cat-meals.jpg",
    items: [
      {
        name: "Gujarati Thali", slug: "gujarati-thali", price: 349, popular: true,
        description: "Dal, shaak, rotli, rice and a little something sweet.",
        image: "/images/dish-gujarati-thali.jpg",
        variants: [
          { name: "Classic thali", priceDelta: 0, isDefault: true },
          { name: "Kathiyawadi style", priceDelta: 80 },
        ],
        addOns: thaliAddOns,
      },
      { name: "Mini Gujarati Thali", slug: "mini-gujarati-thali", price: 249, description: "A smaller plate of everyday Gujarati favourites.", image: "/images/dish-mini-gujarati-thali.jpg", addOns: thaliAddOns },
      { name: "Kathiyawadi Thali", slug: "kathiyawadi-thali", price: 389, popular: true, description: "Bold, spicy shaak with bajra rotla and garlic chutney.", image: "/images/dish-kathiyawadi-thali.jpg", addOns: thaliAddOns },
    ],
  },
  {
    name: "Drinks", slug: "drinks", sortOrder: 5,
    description: "Churned, chilled and poured with care.",
    image: "/images/cat-drinks.jpg",
    items: [
      { name: "Chaas", slug: "chaas", price: 59, description: "Chilled, lightly salted buttermilk.", image: "/images/dish-chaas.jpg" },
      { name: "Masala Chaas", slug: "masala-chaas", price: 79, popular: true, description: "Buttermilk with roasted cumin and coriander.", image: "/images/dish-masala-chaas.jpg" },
      { name: "Lassi", slug: "lassi", price: 99, description: "Thick, sweet yogurt with a touch of cardamom.", image: "/images/dish-lassi.jpg" },
      { name: "Tea", slug: "tea", price: 49, description: "Mildly Indian chai with ginger and cardamom.", image: "/images/dish-tea.jpg" },
    ],
  },
  {
    name: "Sweets", slug: "sweets", sortOrder: 6,
    description: "A sweet finish, Gujarati style.",
    image: "/images/cat-sweets.jpg",
    items: [
      { name: "Shrikhand", slug: "shrikhand", price: 119, popular: true, description: "Strained yogurt with saffron and pistachio.", image: "/images/dish-shrikhand.jpg" },
      { name: "Gulab Jamun", slug: "gulab-jamun", price: 109, description: "Soft milk dumplings in fragrant syrup.", image: "/images/dish-gulab-jamun.jpg" },
      { name: "Mohanthal", slug: "mohanthal", price: 129, description: "Gujarati gram-flour fudge with ghee and nuts.", image: "/images/dish-mohanthal.jpg" },
    ],
  },
];
