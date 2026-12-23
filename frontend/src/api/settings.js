import { apiFetch } from './client'

export const PICKUP_POINT = {
  title: 'AANGAN Gujarati Restaurant · Ahmedabad',
  detail: '12 Heritage Lane, Navrangpura, Ahmedabad · Demo location',
}

export const FALLBACK_PICKUP_DETAIL = 'Navrangpura, Ahmedabad, Gujarat · Demo location'

export function buildPickupPoint(settings) {
  const name = settings?.name?.trim() || 'AANGAN Gujarati Restaurant'
  const city = settings?.city?.trim() || 'Ahmedabad'
  const addressLine = settings?.addressLine?.trim()
  const detail = addressLine && city ? `${addressLine}, ${city} · Demo location` : FALLBACK_PICKUP_DETAIL
  return { title: `${name} · ${city}`, detail }
}

export async function fetchPublicSettings() {
  return apiFetch('/settings')
}
