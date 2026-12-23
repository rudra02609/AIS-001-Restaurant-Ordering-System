import { apiFetch } from './client'
import { categoryTaglines, dishMeta, variantNotes } from '../data/menu'
import { getVariantKey, resolveMenuItemImage } from '../data/dishImages'

const ADD_ON_ORDER = ['Extra rotli', 'Masala Chaas', 'Extra Sweet', 'Extra Puri']

let catalog = { categories: [], items: [] }
let catalogPromise = null

/** Maps an API menu item onto the dish shape the storefront components render. */
export function normalizeItem(item) {
  const variants = (item.variants || []).map((variant) => ({
    id: variant.id,
    key: getVariantKey(variant.name, variant.isDefault),
    label: variant.name,
    note: variantNotes[`${item.slug}|${variant.name}`] || '',
    price: variant.priceDelta,
    isDefault: variant.isDefault,
    isAvailable: variant.isAvailable,
  }))
  const addOns = (item.addOns || [])
    .map((addOn) => ({
      id: addOn.id,
      label: addOn.name,
      price: addOn.price,
      isAvailable: addOn.isAvailable,
    }))
    .sort((a, b) => {
      const aIndex = ADD_ON_ORDER.indexOf(a.label)
      const bIndex = ADD_ON_ORDER.indexOf(b.label)
      if (aIndex === -1 && bIndex === -1) return a.label.localeCompare(b.label)
      if (aIndex === -1) return 1
      if (bIndex === -1) return -1
      return aIndex - bIndex
    })
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    description: item.description,
    image: resolveMenuItemImage(item.slug, item.imageUrl),
    price: item.price,
    foodType: item.foodType || 'VEG',
    popular: Boolean(item.isPopular),
    available: item.isAvailable !== false,
    categorySlug: item.category?.slug,
    categoryName: item.category?.name,
    meta: dishMeta[item.slug] || 'Made to order',
    options: { variants, addOns },
  }
}

export function normalizeCategory(category, items) {
  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    tagline: categoryTaglines[category.slug] || category.description || '',
    description: category.description,
    image: category.imageUrl,
    items: items.filter((item) => item.categorySlug === category.slug),
  }
}

export async function fetchMenu() {
  const [categories, items] = await Promise.all([
    apiFetch('/menu/categories'),
    apiFetch('/menu/items?limit=100'),
  ])
  const normalizedItems = items.map(normalizeItem)
  const normalizedCategories = categories
    .map((category) => normalizeCategory(category, normalizedItems))
    .filter((category) => category.items.length > 0)
  return { categories: normalizedCategories, items: normalizedItems }
}

/** Loads the menu once and caches it for the whole session. */
export function loadMenu() {
  if (!catalogPromise) {
    catalogPromise = fetchMenu()
      .then((next) => {
        catalog = next
        return next
      })
      .catch((error) => {
        catalogPromise = null
        throw error
      })
  }
  return catalogPromise
}

export function getMenuSnapshot() {
  return catalog
}

export function findMenuItem(slug) {
  return catalog.items.find((item) => item.slug === slug) || null
}

export function resetMenuCache() {
  catalogPromise = null
  catalog = { categories: [], items: [] }
}
