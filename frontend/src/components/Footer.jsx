import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, CalendarX, Clock, Leaf, MapPin } from 'lucide-react'
import Logo from './Logo.jsx'

const REDUCE_MOTION_KEY = 'aangan-reduce-motion'

const FOOTER_ART = {
  haveli: '/footer/ivory/footer-haveli-ivory.svg',
  lotus: '/footer/ivory/footer-lotus-ivory.svg',
  culinary: '/footer/ivory/footer-culinary-ivory.svg',
  bandhani: '/footer/ivory/footer-bandhani-ivory.svg',
  patola: '/footer/ivory/footer-patola-ivory.svg',
  celebration: '/footer/ivory/footer-celebration-ivory.svg',
  skyline: '/footer/ivory/footer-skyline-ivory.svg',
}

function getFooterVariant(pathname) {
  const path = (pathname || '/').replace(/\/+$/, '') || '/'

  if (path === '/') return 'haveli'
  if (path === '/menu') return 'lotus'
  if (path.startsWith('/menu/')) return 'culinary'
  if (path === '/cart') return 'bandhani'
  if (path === '/checkout') return 'patola'
  if (/^\/order\/(placed|confirmation|confirmed|success)(\/|$)/.test(path)) return 'celebration'
  if (/^\/order\/(tracking|status)(\/|$)/.test(path)) return 'skyline'
  return 'haveli'
}

function readReduceMotion() {
  try {
    return localStorage.getItem(REDUCE_MOTION_KEY) === 'true'
  } catch {
    return false
  }
}

export function SiteFooter() {
  const [reduceMotion, setReduceMotion] = useState(readReduceMotion)
  const { pathname } = useLocation()
  const variant = getFooterVariant(pathname)
  const artwork = FOOTER_ART[variant]

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion)
    try {
      localStorage.setItem(REDUCE_MOTION_KEY, String(reduceMotion))
    } catch {
      /* storage unavailable */
    }
  }, [reduceMotion])

  return (
    <footer className={`site-footer site-footer--${variant}`} data-footer-variant={variant}>
      <img className="site-footer__wave" src="/footer/ivory/footer-golden-wave.svg" alt="" aria-hidden="true" />
      <div className="site-footer__surface" aria-hidden="true" />
      <img
        key={variant}
        className="site-footer__art"
        src={artwork}
        alt=""
        aria-hidden="true"
        draggable="false"
      />

      <div className="container site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Logo heritage />
            <span className="site-footer__brand-divider" aria-hidden="true" />
            <p>Good food has a home.</p>
          </div>

          <div className="site-footer__col">
            <span className="site-footer__label">Explore</span>
            <nav className="site-footer__nav" aria-label="Footer">
              <Link to="/menu" className="site-footer__link">
                Our menu <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
              <Link to="/#story" className="site-footer__link">
                Our story <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
              <Link to="/#visit" className="site-footer__link">
                Visit us <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </nav>
          </div>

          <div className="site-footer__col">
            <span className="site-footer__label">Say nam chho</span>
            <ul className="site-footer__info">
              <li>
                <MapPin size={15} aria-hidden="true" />
                <span>Navrangpura, Ahmedabad, Gujarat</span>
              </li>
              <li>
                <Clock size={15} aria-hidden="true" />
                <span>Tue–Sun: 8:00 AM–9:30 PM</span>
              </li>
              <li>
                <CalendarX size={15} aria-hidden="true" />
                <span>Mon: Closed</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© AANGAN · Fictional restaurant demo</span>
          <span>
            Built by <span className="site-footer__credit">Ace Intelligence Systems</span>
          </span>
          <button
            type="button"
            className="site-footer__reduce-btn"
            aria-pressed={reduceMotion}
            onClick={() => setReduceMotion((value) => !value)}
          >
            <Leaf size={12} aria-hidden="true" />
            Reduce motion: {reduceMotion ? 'On' : 'Off'}
          </button>
        </div>
      </div>
      <div className="site-footer__ornament" aria-hidden="true" />
    </footer>
  )
}

export function SlimFooter() {
  return <SiteFooter />
}

export function MenuFooter() {
  return <SiteFooter />
}
