import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function Navbar() {
  const { pathname } = useLocation()
  const { openBag } = useShop()
  const [mobileOpen, setMobileOpen] = useState(false)
  const isHome = pathname === '/'
  const useHomeHeader = isHome || pathname === '/menu'

  const links = isHome
    ? [
        { label: 'Our menu', to: '/menu' },
        { label: 'Our story', href: '#story' },
        { label: 'Visit us', href: '#visit' },
      ]
    : [
        { label: 'Home', to: '/' },
        { label: 'Menu', to: '/menu' },
        { label: 'Track order', to: '/order/tracking' },
      ]

  return (
    <header className={`site-nav ${useHomeHeader ? 'site-nav--home' : 'site-nav--inner'}`}>
      <div className="site-nav__inner">
        <Logo trim={useHomeHeader} />
        <nav className="site-nav__links" aria-label="Primary">
          {links.map((link) =>
            link.to ? (
              <Link key={link.label} to={link.to} className="site-nav__link">
                {link.label}
              </Link>
            ) : (
              <a key={link.label} href={isHome ? link.href : `/${link.href}`} className="site-nav__link">
                {link.label}
              </a>
            ),
          )}
        </nav>
        <div className="site-nav__actions">
          <button type="button" className="btn btn--cream btn--small site-nav__bag" onClick={openBag}>
            View bag
            {useHomeHeader && <ArrowUpRight size={12} />}
          </button>
          <button
            type="button"
            className="site-nav__toggle"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="site-nav__mobile">
          {links.map((link) =>
            link.to ? (
              <Link key={link.label} to={link.to} className="site-nav__mobile-link" onClick={() => setMobileOpen(false)}>
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={isHome ? link.href : `/${link.href}`}
                className="site-nav__mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ),
          )}
          <button type="button" className="btn btn--forest btn--block" onClick={() => { setMobileOpen(false); openBag() }}>
            View bag
          </button>
        </div>
      )}
    </header>
  )
}
