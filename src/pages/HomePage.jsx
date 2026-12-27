import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import SiteHeader from '../components/layout/SiteHeader.jsx'
import { setPageSEO } from '../utils/seo.js'
import './HomePage.css'

export default function HomePage() {
  useEffect(() => {
    setPageSEO({
      title: 'یزدان رضوانی | یزدان موزیک — وب‌سایت رسمی',
      description: 'وب‌سایت رسمی یزدان رضوانی؛ معرفی خواننده، آثار موسیقی و تازه‌ترین آهنگ‌های یزدان موزیک.',
      path: '/',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'یزدان رضوانی',
        alternateName: ['Yazdan Rezvani', 'Yazdan', 'یزدان موزیک'],
        jobTitle: 'خواننده و هنرمند موسیقی',
        url: 'https://artist-music-website.onrender.com/',
        image: 'https://artist-music-website.onrender.com/yazdan.jpg',
        sameAs: [
          'https://www.instagram.com/yazdan__rezvani/',
          'https://t.me/yazdan_rezvani',
        ],
      },
    })
  }, [])

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-background" aria-hidden="true">
          <div className="home-photo-frame">
            <img
              className="home-background-image"
              src="/yazdan.jpg"
              alt=""
              fetchPriority="high"
            />
          </div>
          <div className="home-image-shade" />
          <div className="home-smoked-glass" />
        </div>

        <SiteHeader />

        <div className="home-content">
          <h1 className="home-title">Yazdan Music</h1>
          <Link className="home-music-button" to="/music">
            <span>کلیک برای دیدن آهنگ‌ها</span>
          </Link>
        </div>
      </section>
    </main>
  )
}
