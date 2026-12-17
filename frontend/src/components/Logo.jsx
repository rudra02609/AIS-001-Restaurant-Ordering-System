import { Link } from 'react-router-dom'

export default function Logo({ to = '/', className = '', dark = false, trim = false }) {
  const src = dark ? '/images/logo-dark.png' : trim ? '/images/logo-light-trim.png' : '/images/logo-light.png'
  return (
    <Link to={to} className={`logo ${className}`} aria-label="AANGAN home">
      <img src={src} alt="AANGAN — Gujarati Restaurant" />
    </Link>
  )
}
