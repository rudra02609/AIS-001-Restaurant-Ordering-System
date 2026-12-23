import { resolveDishImage } from './dishImages'

export const TAX_RATE = 0.05
export const DELIVERY_FEE = 45

export const THALI_SLUGS = ['gujarati-thali', 'kathiyawadi-thali', 'mini-gujarati-thali']

export const thaliAllergens = {
  'gujarati-thali': 'Contains dairy, wheat and mustard. Tell us about any allergies before ordering.',
  'kathiyawadi-thali': 'Contains dairy and wheat. Tell us about any allergies before ordering.',
  'mini-gujarati-thali': 'Contains dairy and wheat. Tell us about any allergies before ordering.',
}

export const categories = [
  {
    slug: 'gujarati-nasta',
    name: 'Gujarati Nasta',
    tagline: 'The little bites Gujarat wakes up for.',
    description: 'Crisp, steamed and always shared.',
    image: '/images/cat-gujarati-nasta.jpg',
    items: [
      {
        slug: 'fafda-jalebi',
        name: 'Fafda-Jalebi',
        price: 169,
        description: 'Crisp gram-flour ribbons with warm jalebi.',
        image: '/images/dish-fafda-jalebi.jpg',
        popular: true,
      },
      {
        slug: 'white-dhokla',
        name: 'White Dhokla',
        price: 129,
        description: 'Steamed gram-flour squares with a tangy tempering.',
        image: '/images/dish-white-dhokla.jpg',
      },
      {
        slug: 'nylon-khaman',
        name: 'Nylon Khaman',
        price: 139,
        description: 'Extra-light, airy khaman with a hint of lemon.',
        image: '/images/dish-nylon-khaman.jpg',
      },
      {
        slug: 'khandvi',
        name: 'Khandvi',
        price: 149,
        description: 'Silky gram-flour rolls with mustard and coconut.',
        image: '/images/dish-khandvi.jpg',
        popular: true,
      },
    ],
  },
  {
    slug: 'breakfast',
    name: 'Breakfast',
    tagline: 'A warm start, Gujarati style.',
    description: 'Griddle-fresh and made to order.',
    image: '/images/cat-breakfast.jpg',
    items: [
      {
        slug: 'masala-thepla',
        name: 'Masala Thepla',
        price: 109,
        description: 'Soft whole-wheat flatbread with pickle.',
        image: '/images/dish-masala-thepla.jpg',
      },
      {
        slug: 'methi-thepla',
        name: 'Methi Thepla',
        price: 129,
        description: 'Fenugreek flatbreads with cool curd.',
        image: '/images/dish-methi-thepla.jpg',
        popular: true,
      },
      {
        slug: 'poha',
        name: 'Poha',
        price: 99,
        description: 'Lemon-bright flattened rice with peanuts.',
        image: '/images/dish-poha.jpg',
      },
      {
        slug: 'masala-puri',
        name: 'Masala Puri',
        price: 139,
        description: 'Spiced wheat puris with a side of potato shaak.',
        image: '/images/dish-masala-puri.jpg',
      },
    ],
  },
  {
    slug: 'snacks',
    name: 'Snacks',
    tagline: 'Something crisp, tangy or tucked into a bun.',
    description: 'The in-between bites worth waiting for.',
    image: '/images/cat-snacks.jpg',
    items: [
      {
        slug: 'samosa',
        name: 'Samosa',
        price: 99,
        description: 'Golden pastry with spiced potato and peas.',
        image: '/images/dish-samosa.jpg',
      },
      {
        slug: 'kachori',
        name: 'Kachori',
        price: 109,
        description: 'Flaky pastry filled with spiced lentils.',
        image: '/images/dish-kachori.jpg',
      },
      {
        slug: 'dabeli',
        name: 'Dabeli',
        price: 99,
        description: 'Kutchi-style potato bun with peanuts and chutney.',
        image: '/images/dish-dabeli.jpg',
        popular: true,
      },
      {
        slug: 'vada-pav',
        name: 'Vada Pav',
        price: 99,
        description: 'Potato fritter in a soft bun with garlic chutney.',
        image: '/images/dish-vada-pav.jpg',
      },
    ],
  },
  {
    slug: 'meals',
    name: 'Meals',
    tagline: 'The generous, sit-down side of the menu.',
    description: 'Thalis built around the season.',
    image: '/images/cat-meals.jpg',
    items: [
      {
        slug: 'gujarati-thali',
        name: 'Gujarati Thali',
        price: 349,
        description: 'Dal, shaak, rotli, rice and a little something sweet.',
        image: '/images/dish-gujarati-thali.jpg',
        popular: true,
        meta: 'Classic thali · Made to order',
        options: {
          variants: [
            { id: 'classic', label: 'Classic thali', note: 'Seasonal Gujarati sides', price: 0 },
            { id: 'kathiyawadi', label: 'Kathiyawadi style', note: 'Bolder sides, a little more heat', price: 80 },
          ],
          addOns: [
            { id: 'extra-rotli', label: 'Extra rotli', price: 25 },
            { id: 'masala-chaas', label: 'Masala Chaas', price: 59 },
          ],
        },
      },
      {
        slug: 'mini-gujarati-thali',
        name: 'Mini Gujarati Thali',
        price: 249,
        description: 'A smaller plate of everyday Gujarati favourites.',
        image: '/images/dish-mini-gujarati-thali.jpg',
        meta: 'Smaller plate · Made to order',
      },
      {
        slug: 'kathiyawadi-thali',
        name: 'Kathiyawadi Thali',
        price: 389,
        description: 'Bold, spicy shaak with bajra rotla and garlic chutney.',
        image: '/images/dish-kathiyawadi-thali.jpg',
        popular: true,
        meta: 'Bold & spicy · Made to order',
      },
    ],
  },
  {
    slug: 'drinks',
    name: 'Drinks',
    tagline: 'Cool down, or sit a little longer.',
    description: 'Churned, chilled and poured with care.',
    image: '/images/cat-drinks.jpg',
    items: [
      {
        slug: 'chaas',
        name: 'Chaas',
        price: 59,
        description: 'Chilled, lightly salted buttermilk.',
        image: '/images/dish-chaas.jpg',
      },
      {
        slug: 'masala-chaas',
        name: 'Masala Chaas',
        price: 79,
        description: 'Buttermilk with roasted cumin and coriander.',
        image: '/images/dish-masala-chaas.jpg',
        popular: true,
      },
      {
        slug: 'lassi',
        name: 'Lassi',
        price: 99,
        description: 'Thick, sweet yogurt with a touch of cardamom.',
        image: '/images/dish-lassi.jpg',
      },
      {
        slug: 'tea',
        name: 'Tea',
        price: 49,
        description: 'Mildly Indian chai with ginger and cardamom.',
        image: '/images/dish-tea.jpg',
      },
    ],
  },
  {
    slug: 'sweets',
    name: 'Sweets',
    tagline: 'Always leave a little room.',
    description: 'A sweet finish, Gujarati style.',
    image: '/images/cat-sweets.jpg',
    items: [
      {
        slug: 'shrikhand',
        name: 'Shrikhand',
        price: 119,
        description: 'Strained yogurt with saffron and pistachio.',
        image: '/images/dish-shrikhand.jpg',
        popular: true,
      },
      {
        slug: 'gulab-jamun',
        name: 'Gulab Jamun',
        price: 109,
        description: 'Soft milk dumplings in fragrant syrup.',
        image: '/images/dish-gulab-jamun.jpg',
      },
      {
        slug: 'mohanthal',
        name: 'Mohanthal',
        price: 129,
        description: 'Gujarati gram-flour fudge with ghee and nuts.',
        image: '/images/dish-mohanthal.jpg',
      },
    ],
  },
]

export const allDishes = categories.flatMap((category) =>
  category.items.map((item) => ({ ...item, category: category.name, categorySlug: category.slug })),
)

// Presentation copy that the API does not carry. Kept here so the storefront,
// the seed data and the approved design stay in step.
export const categoryTaglines = {
  'gujarati-nasta': 'The little bites Gujarat wakes up for.',
  breakfast: 'A warm start, Gujarati style.',
  snacks: 'Something crisp, tangy or tucked into a bun.',
  meals: 'The generous, sit-down side of the menu.',
  drinks: 'Cool down, or sit a little longer.',
  sweets: 'Always leave a little room.',
}

export const dishMeta = {
  'gujarati-thali': 'Classic thali · Made to order',
  'mini-gujarati-thali': 'Smaller plate · Made to order',
  'kathiyawadi-thali': 'Bold & spicy · Made to order',
}

export const variantNotes = {
  'gujarati-thali|Classic thali': 'Seasonal Gujarati sides',
  'gujarati-thali|Kathiyawadi style': 'Bolder sides, a little more heat',
}

export function getDish(slug) {
  return allDishes.find((dish) => dish.slug === slug)
}

export function getCategory(slug) {
  return categories.find((category) => category.slug === slug)
}

export const homeFavorites = [
  {
    slug: 'gujarati-thali',
    name: 'Gujarati Thali',
    price: 349,
    description: 'Dal, shaak, rotli and all the little things that make a meal.',
    image: '/images/fav-gujarati-thali.jpg',
    meta: 'Classic thali · Made to order',
  },
  {
    slug: 'khandvi',
    name: 'Khandvi',
    price: 149,
    description: 'Soft gram-flour rolls with mustard seeds and fresh coconut.',
    image: resolveDishImage('khandvi', '/images/fav-khandvi.jpg'),
    meta: 'Six pieces · Coconut & mustard',
  },
  {
    slug: 'fafda-jalebi',
    name: 'Fafda-Jalebi',
    price: 169,
    description: 'Crisp ribbons of fafda, paired with syrupy spirals.',
    image: resolveDishImage('fafda-jalebi', '/images/fav-fafda-jalebi.jpg'),
    meta: 'The classic pairing',
  },
]

export const homeCategories = [
  { slug: 'gujarati-nasta', name: 'Gujarati Nasta', count: 4, image: resolveDishImage('khandvi') },
  { slug: 'breakfast', name: 'Breakfast', count: 4, image: resolveDishImage('poha') },
  { slug: 'snacks', name: 'Snacks', count: 4, image: resolveDishImage('samosa') },
  { slug: 'meals', name: 'Meals', count: 3, image: resolveDishImage('gujarati-thali') },
  { slug: 'drinks', name: 'Drinks', count: 4, image: resolveDishImage('masala-chaas') },
  { slug: 'sweets', name: 'Sweets', count: 3, image: resolveDishImage('mohanthal') },
]

export const guestNotes = [
  {
    quote: 'The tiny bowls are the best part. There’s something different in every bite.',
    author: 'Demo diner A',
    className: 'note-card--a',
  },
  {
    quote: 'Fafda and jalebi together is exactly how I want to start a Sunday.',
    author: 'Demo diner B',
    className: 'note-card--b',
  },
  {
    quote: 'I’d save a little room for the shrikhand.',
    author: 'Demo diner C',
    className: 'note-card--c',
  },
]

export const menuAdminItems = [
  { id: 'm1', name: 'Gujarati Thali', category: 'Meals', price: 349, options: '2 variants · 3 add-ons', available: true },
  { id: 'm2', name: 'Fafda-Jalebi', category: 'Gujarati Nasta', price: 169, options: '2 variants · 2 add-ons', available: true },
  { id: 'm3', name: 'Nylon Khaman', category: 'Gujarati Nasta', price: 139, options: '2 variants · 1 add-on', available: true },
  { id: 'm4', name: 'Khandvi', category: 'Gujarati Nasta', price: 149, options: '1 variant · 1 add-on', available: true },
  { id: 'm5', name: 'Methi Thepla', category: 'Breakfast', price: 129, options: '2 variants · 2 add-ons', available: true },
  { id: 'm6', name: 'Dabeli', category: 'Snacks', price: 99, options: '1 variant · 2 add-ons', available: true },
  { id: 'm7', name: 'Masala Chaas', category: 'Drinks', price: 79, options: '2 variants · 0 add-ons', available: true },
  { id: 'm8', name: 'Shrikhand', category: 'Sweets', price: 119, options: '1 variant · 0 add-ons', available: false },
]

export const adminCategories = ['Gujarati Nasta', 'Breakfast', 'Snacks', 'Meals', 'Drinks', 'Sweets']

export const adminOrders = [
  {
    id: 'SS-1042',
    customer: 'Mira Shah',
    time: '12:48 pm',
    channel: 'Delivery',
    status: 'Preparing',
    payment: 'Due',
    total: 567.9,
    items: [
      { name: 'Gujarati Thali', qty: 1, price: 349 },
      { name: 'Khandvi', qty: 1, price: 149 },
    ],
    fees: 69.9,
    address: '24 Banyan Lane, Navrangpura, Ahmedabad 380009',
    paymentLabel: 'Due · Cash on Delivery',
  },
  {
    id: 'SS-1041',
    customer: 'Dev Patel',
    time: '12:35 pm',
    channel: 'Pickup',
    status: 'Confirmed',
    payment: 'Due',
    total: 304.5,
    items: [
      { name: 'Mini Gujarati Thali', qty: 1, price: 249 },
      { name: 'Chaas', qty: 1, price: 59 },
    ],
    fees: -3.5,
    address: '12 Heritage Lane, Navrangpura, Ahmedabad · Demo location',
    paymentLabel: 'Due · Cash on Delivery',
  },
  {
    id: 'SS-1040',
    customer: 'Ina Mehta',
    time: '12:19 pm',
    channel: 'Delivery',
    status: 'Completed',
    payment: 'Paid',
    total: 567.5,
    items: [
      { name: 'Kathiyawadi Thali', qty: 1, price: 389 },
      { name: 'Masala Chaas', qty: 1, price: 79 },
    ],
    fees: 99.5,
    address: '24 Banyan Lane, Navrangpura, Ahmedabad 380009',
    paymentLabel: 'Paid · Sandbox online',
  },
  {
    id: 'SS-1039',
    customer: 'Reva Desai',
    time: '11:56 am',
    channel: 'Pickup',
    status: 'Completed',
    payment: 'Paid',
    total: 188,
    items: [
      { name: 'Fafda-Jalebi', qty: 1, price: 169 },
      { name: 'Tea', qty: 1, price: 49 },
    ],
    fees: -30,
    address: '12 Heritage Lane, Navrangpura, Ahmedabad · Demo location',
    paymentLabel: 'Paid · Sandbox online',
  },
  {
    id: 'SS-1038',
    customer: 'Jay Amin',
    time: '11:42 am',
    channel: 'Delivery',
    status: 'Cancelled',
    payment: 'Refunded',
    total: 323.25,
    items: [
      { name: 'Gujarati Thali', qty: 1, price: 349 },
    ],
    fees: -25.75,
    address: '24 Banyan Lane, Navrangpura, Ahmedabad 380009',
    paymentLabel: 'Refunded · Sandbox online',
  },
  {
    id: 'SS-1037',
    customer: 'Neel Joshi',
    time: '11:18 am',
    channel: 'Pickup',
    status: 'Placed',
    payment: 'Due',
    total: 136.5,
    items: [
      { name: 'Dabeli', qty: 1, price: 99 },
      { name: 'Chaas', qty: 1, price: 59 },
    ],
    fees: -21.5,
    address: '12 Heritage Lane, Navrangpura, Ahmedabad · Demo location',
    paymentLabel: 'Due · Cash on Delivery',
  },
]

export const defaultSettings = {
  restaurantName: 'AANGAN Gujarati Restaurant',
  phone: '+91 90000 00000',
  email: 'hello@aangangujaratikitchen.example',
  address: '12 Heritage Lane, Navrangpura, Ahmedabad',
  hoursWeek: '08:00–21:30',
  hoursMonday: 'Closed',
  delivery: 'Enabled · 5 km radius',
  pickup: 'Enabled · 15–25 min',
  taxRate: '5%',
  deliveryCharge: '₹45.00',
  minimumOrder: '₹149.00',
  cod: 'Enabled',
  online: 'Enabled · test payments only',
}

export function formatINR(value, decimals = false) {
  const options = decimals
    ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    : { maximumFractionDigits: 0 }
  return `₹${Number(value || 0).toLocaleString('en-IN', options)}`
}
