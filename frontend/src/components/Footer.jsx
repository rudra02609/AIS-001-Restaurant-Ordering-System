import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__top">
        <div className="site-footer__brand">
          <Logo trim />
          <p>Good food has a home.</p>
        </div>
        <div className="site-footer__col">
          <span className="site-footer__label">Explore</span>
          <Link to="/menu" className="site-footer__link">
            Our menu <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="site-footer__col">
          <span className="site-footer__label">Say nam chho</span>
          <p>Ahmedabad, Gujarat · Demo location</p>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <span>© AANGAN · Fictional restaurant demo</span>
        <span>Built by <span className="site-footer__credit">Ace Intelligence Systems</span></span>
      </div>
      <div className="container site-footer__reduce">
        <button type="button" className="site-footer__reduce-btn">
          Reduce motion: Off
        </button>
      </div>
    </footer>
  )
}

export function SlimFooter() {
  return (
    <footer className="slim-footer">
      <div className="container slim-footer__inner">
        AIS-001 by Ace Intelligence Systems · Fictional restaurant demo
      </div>
    </footer>
  )
}

export function MenuFooter() {
  return (
    <footer className="menu-footer">
      <div className="container">
        <div className="menu-footer__top">
          <Logo />
          <p>Fictional restaurant demo · Ace Intelligence Systems</p>
        </div>
        <div className="menu-footer__links">
          <Link to="/">Back to home <span aria-hidden="true">↗</span></Link>
          <span>Reduced motion: Off</span>
        </div>
      </div>
    </footer>
  )
}
