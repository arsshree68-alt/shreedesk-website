import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App.tsx'
import { pageInfo } from './lib/routes.ts'
import './styles/site.css'
const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
// Unknown paths may load the root SPA shell instead of matching server markup.
if (root.dataset.page === pageInfo(location.pathname).path) hydrateRoot(root, app)
else createRoot(root).render(app)
