import { Link } from 'react-router-dom'

export const LOGO_ASSETS = {
  emeraldGold: '/logo/aangan-logo-emerald-gold.png',
  ivory: '/logo/aangan-logo-ivory.png',
}

export default function Logo({ to = '/', className = '', dark = false, heritage = false, header = false }) {
  const useEmeraldGold = dark || heritage || header
  const src = useEmeraldGold ? LOGO_ASSETS.emeraldGold : LOGO_ASSETS.ivory
  return (
    <Link to={to} className={`logo ${className}`} aria-label="AANGAN home">
      <img src={src} alt="AANGAN — Gujarati Restaurant" />
    </Link>
  )
}
