/**
 * Single source of truth for dish photography.
 *
 * Each entry maps a dish slug to its photo in `public/menu/`, using the exact
 * filename (original spacing and casing preserved). Dish slugs without an
 * entry keep the image they already had, so no dish is ever shown with
 * another dish's photo.
 */
const MENU_IMAGES = {
  'gujarati-thali': 'Gujarati Thali.jpg',
  'white-dhokla': 'white dhokla.jpg',
  'nylon-khaman': 'nylon khaman.jpg',
  'khandvi': 'khandvi.jpg',
  'masala-thepla': 'masala thepla.jpg',
  'methi-thepla': 'methi thepla.jpg',
  'poha': 'poha.jpg',
  'masala-puri': 'masala puri.jpg',
  'samosa': 'samosa.jpg',
  'kachori': 'kachori.jpg',
  'dabeli': 'dabeli.jpg',
  'vada-pav': 'vadapav.jpg',
  'masala-chaas': 'masala chaas.jpg',
  'mohanthal': 'mohanthal.jpg',
  'tea': 'masala chai.jpg',
}

/** URL-encodes each segment so spaces and special characters load reliably. */
function encodePath(path) {
  return path.split('/').map(encodeURIComponent).join('/')
}

/** Returns the `public/menu/` photo for a dish slug, or the given fallback. */
export function resolveDishImage(slug, fallback = '') {
  const file = MENU_IMAGES[slug]
  return file ? encodePath(`/menu/${file}`) : fallback
}

/**
 * Per-dish framing for Menu cards (`~1.67:1` container) so each photograph
 * shows the full dish cleanly without awkward cropping, watermarks, or empty bars.
 */
const DISH_IMAGE_FIT = {
  'gujarati-thali': { objectFit: 'cover', objectPosition: 'center 74%' },
  'white-dhokla': { objectFit: 'cover', objectPosition: 'center 54%' },
  'nylon-khaman': { objectFit: 'cover', objectPosition: 'center 48%' },
  'khandvi': { objectFit: 'cover', objectPosition: 'center 50%' },
  'masala-thepla': { objectFit: 'cover', objectPosition: 'center 58%' },
  'methi-thepla': { objectFit: 'cover', objectPosition: 'center 55%' },
  'poha': { objectFit: 'cover', objectPosition: 'center 52%' },
  'masala-puri': { objectFit: 'cover', objectPosition: 'center 50%' },
  'samosa': { objectFit: 'cover', objectPosition: 'center 52%' },
  'kachori': { objectFit: 'cover', objectPosition: 'center 0%' },
  'dabeli': { objectFit: 'cover', objectPosition: 'center 48%' },
  'vada-pav': { objectFit: 'cover', objectPosition: 'center 58%' },
  'masala-chaas': { objectFit: 'cover', objectPosition: 'center 45%' },
  'mohanthal': { objectFit: 'cover', objectPosition: 'center 52%' },
  'tea': { objectFit: 'cover', objectPosition: 'center 74%' },
}

/** Returns inline `objectFit` / `objectPosition` styles for a dish card image. */
export function getDishImageStyle(slug) {
  return DISH_IMAGE_FIT[slug] || { objectFit: 'cover', objectPosition: 'center' }
}

/** Hides a dish photo that failed to load, leaving the card's background. */
export function handleDishImageError(event) {
  event.currentTarget.style.visibility = 'hidden'
}
