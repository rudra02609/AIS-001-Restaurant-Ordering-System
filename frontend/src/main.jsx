import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/global.css'
import './styles/customer.css'
import './styles/admin.css'
import App from './App.jsx'
import { ShopProvider } from './context/ShopContext.jsx'
import { MenuProvider } from './context/MenuContext.jsx'
import { AdminProvider } from './context/AdminContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <MenuProvider>
        <ShopProvider>
          <AdminProvider>
            <App />
          </AdminProvider>
        </ShopProvider>
      </MenuProvider>
    </BrowserRouter>
  </StrictMode>,
)
