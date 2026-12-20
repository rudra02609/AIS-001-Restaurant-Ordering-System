import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarX, Clock, EyeOff, MapPin } from 'lucide-react'

const REDUCE_MOTION_KEY = 'aangan-reduce-motion'

const DIRECTIONS_URL =
  'https://www.google.com/maps/search/?api=1&query=Navrangpura%2C+Ahmedabad%2C+Gujarat'

function readReduceMotion() {
  try {
    return localStorage.getItem(REDUCE_MOTION_KEY) === 'true'
  } catch {
    return false
  }
}

export function SiteFooter() {
  const [reduceMotion, setReduceMotion] = useState(readReduceMotion)

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion)
    try {
      localStorage.setItem(REDUCE_MOTION_KEY, String(reduceMotion))
    } catch {
      /* storage unavailable */
    }
  }, [reduceMotion])

  return (
    <footer className="site-footer" id="visit">
      <div className="site-footer__backdrop" aria-hidden="true" />
      <img className="site-footer__wave" src="/sections/footer-wave.svg" alt="" aria-hidden="true" />
      <img
        className="site-footer__leaves site-footer__leaves--left"
        src="/sections/footer-leaves.svg"
        alt=""
        aria-hidden="true"
      />
      <img
        className="site-footer__leaves site-footer__leaves--right"
        src="/sections/footer-leaves.svg"
        alt=""
        aria-hidden="true"
      />

      <div className="site-footer__inner">
        <div className="site-footer__main">
          <div className="site-footer__art" aria-hidden="true">
            <img src="/sections/footer-ahmedabad.svg" alt="" draggable="false" />
          </div>

          <div className="site-footer__intro">
            <h2 className="site-footer__title">See you in Ahmedabad.</h2>
            <p className="site-footer__sub">Experience the true taste of Gujarat at AANGAN.</p>
            <p className="site-footer__demo">
              Illustrative location and opening hours for this fictional restaurant demo.
            </p>
          </div>

          <div className="site-footer__details">
            <span className="site-footer__divider" aria-hidden="true" />
            <ul className="site-footer__info">
              <li>
                <MapPin size={18} aria-hidden="true" />
                <span>Navrangpura, Ahmedabad, Gujarat</span>
              </li>
              <li>
                <Clock size={18} aria-hidden="true" />
                <span>Tue &ndash; Sun: 8:00 AM &ndash; 9:30 PM</span>
              </li>
              <li>
                <CalendarX size={18} aria-hidden="true" />
                <span>Monday: Closed</span>
              </li>
            </ul>
            <a
              className="site-footer__directions"
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Demo only: opens a Google Maps search for Navrangpura, Ahmedabad. AANGAN is a fictional restaurant with no real address."
            >
              Get Directions <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span className="site-footer__copy">&copy; AANGAN &middot; Fictional restaurant demo</span>
          <span className="site-footer__credit">
            <svg className="site-footer__peak" viewBox="0 0 30 18" aria-hidden="true" focusable="false">
              <path
                d="M1 17L8.5 4L13 11.5L17.5 6L29 17"
                fill="none"
                stroke="#0b3d2a"
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d="M8.5 4L13 11.5L17.5 6L22 12"
                fill="none"
                stroke="#C99B4A"
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle cx="8.5" cy="3.4" r="1.5" fill="#C99B4A" />
            </svg>
            Built by Ace Intelligence Systems
          </span>
          <button
            type="button"
            className="site-footer__reduce-btn"
            aria-pressed={reduceMotion}
            title={`Reduce motion: ${reduceMotion ? 'On' : 'Off'}`}
            onClick={() => setReduceMotion((value) => !value)}
          >
            <EyeOff size={13} aria-hidden="true" />
            <span>Reduce Motion</span>
            <span className="site-footer__reduce-dot" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}

export function SlimFooter() {
  return <SiteFooter />
}

export function MenuFooter() {
  return <SiteFooter />
}
