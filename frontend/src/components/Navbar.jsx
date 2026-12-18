import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, ShoppingBag, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function Navbar() {
  const { pathname, hash } = useLocation()
  const { openBag, itemCount } = useShop()
  const [mobileOpen, setMobileOpen] = useState(false)
  const isHome = pathname === '/'
  const isOrderSection = pathname.startsWith('/order')

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname, hash])

  const links = isHome
    ? [
        { label: 'Our menu', to: '/menu' },
        { label: 'Our story', href: '#story' },
        { label: 'Visit us', href: '#visit' },
      ]
    : [
        { label: 'Home', to: '/', end: true },
        { label: 'Menu', to: '/menu' },
        { label: 'Track order', to: '/order/tracking', activeOn: isOrderSection },
      ]

  const linkClass = (link) => ({ isActive }) =>
    `site-nav__link${isActive || link.activeOn ? ' is-active' : ''}`
  const mobileLinkClass = (link) => ({ isActive }) =>
    `site-nav__mobile-link${isActive || link.activeOn ? ' is-active' : ''}`

  const bagLabel = `View Bag, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`

  return (
    <header className="site-nav">
      <div className="site-nav__surface" aria-hidden="true" />
      <span className="site-nav__silk" aria-hidden="true" />
      <img className="site-nav__wave" src="/header/golden-wave.svg" alt="" aria-hidden="true" />
      <div className="site-nav__inner">
        <Logo heritage />
        <nav className="site-nav__links" aria-label="Primary">
          {links.map((link) =>
            link.to ? (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                className={linkClass(link)}
                aria-current={link.activeOn ? 'page' : undefined}
              >
                {link.label}
              </NavLink>
            ) : (
              <a
                key={link.label}
                href={isHome ? link.href : `/${link.href}`}
                className={`site-nav__link${isHome && hash === link.href ? ' is-active' : ''}`}
                aria-current={isHome && hash === link.href ? 'location' : undefined}
              >
                {link.label}
              </a>
            ),
          )}
        </nav>
        <div className="site-nav__actions">
          <button type="button" className="site-nav__bag" onClick={openBag} aria-label={bagLabel}>
            <ShoppingBag size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>View Bag</span>
            <span className="site-nav__bag-count" aria-hidden="true">
              {itemCount}
            </span>
            <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="site-nav__toggle"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="site-nav__mobile">
          {links.map((link) =>
            link.to ? (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                className={mobileLinkClass(link)}
                aria-current={link.activeOn ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </NavLink>
            ) : (
              <a
                key={link.label}
                href={isHome ? link.href : `/${link.href}`}
                className={`site-nav__mobile-link${isHome && hash === link.href ? ' is-active' : ''}`}
                aria-current={isHome && hash === link.href ? 'location' : undefined}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ),
          )}
          <button
            type="button"
            className="site-nav__bag site-nav__bag--block"
            onClick={() => {
              setMobileOpen(false)
              openBag()
            }}
            aria-label={bagLabel}
          >
            <ShoppingBag size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>View Bag</span>
            <span className="site-nav__bag-count" aria-hidden="true">
              {itemCount}
            </span>
            <ArrowUpRight size={13} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      )}
    </header>
  )
}
