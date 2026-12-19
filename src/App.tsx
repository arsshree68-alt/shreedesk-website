import { Routes, Route } from 'react-router'
import { Layout } from './layouts/Layout.tsx'
import { Home } from './pages/Home.tsx'
import { Directory, ProductDetails, ArticlePage } from './pages/Directory.tsx'
import { About, Solutions, NotFound, Legal } from './pages/Information.tsx'
import { Contact } from './pages/Contact.tsx'
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Directory key="products" />} />
        <Route path="products/:slug" element={<ProductDetails />} />
        <Route path="solutions" element={<Solutions />} />
        <Route path="blog" element={<Directory key="articles" blog />} />
        <Route path="blog/:slug" element={<ArticlePage />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Legal />} />
        <Route path="terms" element={<Legal termsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
