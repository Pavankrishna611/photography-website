import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted fonts — no request to Google Fonts.
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/manrope/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/600.css'

import './styles/tokens.css'
import './styles/global.css'
import './styles/frames.css'
import './styles/portfolio.css'
import './styles/films.css'
import './styles/prewedding.css'
import './styles/services.css'
import './styles/about.css'
import './styles/enquiry.css'
import App from './App'

const AdminApp = lazy(() => import('./admin/AdminApp'))
const isAdminRoute = window.location.pathname.startsWith('/admin')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? (
      <Suspense fallback={null}>
        <AdminApp />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
