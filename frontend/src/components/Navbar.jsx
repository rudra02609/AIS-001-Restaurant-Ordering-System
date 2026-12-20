import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function Navbar() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const { openBag, itemCount } = useShop()
  const [mobileOpen, setMobileOpen] = useState(false)
  const headerRef = useRef(null)
  const isHome = pathname === '/'
  const isOrderSection = pathname.startsWith('/order')

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname, hash])

  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return undefined
    const measure = () => {
      const headerRect = header.getBoundingClientRect()
      const wave = header.querySelector('.site-nav__wave')
      const bottom = Math.max(
        headerRect.bottom,
        wave ? wave.getBoundingClientRect().bottom : headerRect.bottom,
      )
      const offset = Math.max(0, Math.round(bottom - headerRect.top))
      document.documentElement.style.setProperty('--nav-offset', `${offset}px`)
    }
    measure()
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (observer) {
      observer.observe(header)
      const wave = header.querySelector('.site-nav__wave')
      if (wave) observer.observe(wave)
    }
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [pathname])

  const links = [
    { label: 'Home', to: '/', end: true },
    { label: 'Our Menu', to: '/menu' },
    { label: 'Our Story', href: '#story' },
    { label: 'Visit Us', href: '#visit' },
    ...(isOrderSection
      ? [{ label: 'Track Order', to: '/order/tracking', activeOn: true }]
      : []),
  ]

  const isHashActive = (href) => pathname === '/' && hash === href

  const isLinkActive = (link) => {
    if (link.href) return isHashActive(link.href)
    if (link.to === '/') return pathname === '/' && hash !== '#story' && hash !== '#visit'
    if (link.to === '/menu') return pathname === '/menu' || pathname.startsWith('/menu/')
    return Boolean(link.activeOn)
  }

  const linkClass = (link) => `site-nav__link${isLinkActive(link) ? ' is-active' : ''}`
  const mobileLinkClass = (link) =>
    `site-nav__mobile-link${isLinkActive(link) ? ' is-active' : ''}`

  const bagLabel = `View Bag, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`

  const openSearch = () => {
    setMobileOpen(false)
    const triggerSearch = () => {
      document.querySelector('.menu-searchbar__main')?.click()
    }
    if (document.querySelector('.menu-searchbar__main')) {
      triggerSearch()
      return
    }
    navigate('/menu')
    window.setTimeout(triggerSearch, 160)
  }

  return (
    <header
      ref={headerRef}
      className={`site-nav site-nav--heritage${isHome ? ' site-nav--heritage--home' : ''}${isOrderSection ? ' site-nav--heritage--order' : ''}`}
    >
      <div className="site-nav__surface" aria-hidden="true" />
      <img
        className="site-nav__wave"
        src="/header/ivory-gold-wave.png"
        alt=""
        aria-hidden="true"
      />
      <img
        className="site-nav__corner"
        src="/header/ivory-corner-ribbon.png"
        alt=""
        aria-hidden="true"
      />
      <img
        className="site-nav__ornament"
        src="/header/golden-lotus-ornament.svg"
        alt=""
        aria-hidden="true"
      />
      <div className="site-nav__inner">
        <Logo heritage header />
        <nav className="site-nav__links" aria-label="Primary">
          {links.map((link, index) => (
            <Fragment key={link.label}>
              {index > 0 && <span className="site-nav__sep" aria-hidden="true" />}
              {link.to ? (
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={linkClass(link)}
                  aria-current={isLinkActive(link) ? 'page' : false}
                >
                  {link.label}
                </NavLink>
              ) : (
                <a
                  href={isHome ? link.href : `/${link.href}`}
                  className={linkClass(link)}
                  aria-current={isLinkActive(link) ? 'location' : undefined}
                >
                  {link.label}
                </a>
              )}
            </Fragment>
          ))}
        </nav>
        <div className="site-nav__actions">
          <button
            type="button"
            className="site-nav__search"
            onClick={openSearch}
            aria-label="Search dishes"
          >
            <Search size={24} strokeWidth={1.75} />
          </button>
          <button type="button" className="site-nav__bag" onClick={openBag} aria-label={bagLabel}>
            <ShoppingBag size={22} strokeWidth={1.7} aria-hidden="true" />
            <span className="site-nav__bag-label">
              View Bag
              <span className="site-nav__bag-count" aria-hidden="true">
                {' '}({itemCount})
              </span>
            </span>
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
                aria-current={isLinkActive(link) ? 'page' : false}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </NavLink>
            ) : (
              <a
                key={link.label}
                href={isHome ? link.href : `/${link.href}`}
                className={mobileLinkClass(link)}
                aria-current={isLinkActive(link) ? 'location' : undefined}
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
            <ShoppingBag size={22} strokeWidth={1.7} aria-hidden="true" />
            <span className="site-nav__bag-label">
              View Bag
              <span className="site-nav__bag-count" aria-hidden="true">
                {' '}({itemCount})
              </span>
            </span>
          </button>
        </div>
      )}
    </header>
  )
}
