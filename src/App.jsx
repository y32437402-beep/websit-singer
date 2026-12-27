import { useLocation, Route, Routes } from 'react-router-dom'
import ScrollToTop from './components/layout/ScrollToTop.jsx'
import Footer from './components/layout/Footer.jsx'

import HomePage from './pages/HomePage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import MusicPage from './pages/MusicPage.jsx'
import TrackPage from './pages/TrackPage.jsx'

export default function App() {
  const location = useLocation()

  return (
    <>
      <ScrollToTop />

      <div key={location.pathname} className="route-transition">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/music" element={<MusicPage />} />
          <Route path="/music/:slug" element={<TrackPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>

      <Footer />
    </>
  )
}
