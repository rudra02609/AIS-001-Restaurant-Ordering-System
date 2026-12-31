import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { BagDrawer, ToastLayer } from './components/Overlays.jsx'
import Home from './pages/Home.jsx'
import MenuPage from './pages/MenuPage.jsx'
import Customize from './pages/Customize.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import OrderPlaced from './pages/OrderPlaced.jsx'
import Tracking from './pages/Tracking.jsx'
import AdminLayout from './admin/AdminLayout.jsx'
import Billing from './admin/Billing.jsx'
import Dashboard from './admin/Dashboard.jsx'
import MenuManagement from './admin/MenuManagement.jsx'
import OrderHistory from './admin/OrderHistory.jsx'
import Orders from './admin/Orders.jsx'
import Settings from './admin/Settings.jsx'
import Tables from './admin/Tables.jsx'

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash)
      if (target) {
        const reduceMotion =
          document.documentElement.classList.contains('reduce-motion') ||
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        target.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start',
        })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}

function NotFound() {
  return (
    <main className="simple-page">
      <div className="container simple-page__inner">
        <span className="eyebrow">404 / Not on the menu</span>
        <h1>This table isn’t set.</h1>
        <p>The page you’re looking for has wandered off. Let’s get you back to the good stuff.</p>
        <div className="simple-page__actions">
          <Link to="/" className="btn btn--forest">
            Back home
          </Link>
          <Link to="/menu" className="btn btn--ghost-dark">
            Explore the menu
          </Link>
        </div>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/menu/:slug" element={<Customize />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order/placed" element={<OrderPlaced />} />
        <Route path="/order/tracking" element={<Tracking />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="tables" element={<Tables />} />
          <Route path="menu" element={<MenuManagement />} />
          <Route path="orders" element={<Orders />} />
          <Route path="billing" element={<Billing />} />
          <Route path="order-history" element={<OrderHistory />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastLayer />
      <BagDrawer />
    </>
  )
}
