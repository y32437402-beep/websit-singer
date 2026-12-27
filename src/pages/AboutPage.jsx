import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import SiteHeader from '../components/layout/SiteHeader.jsx'
import { setPageSEO } from '../utils/seo.js'
import './AboutPage.css'

function MusicNoteIcon() {
  return (
    <svg className="about-music-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 18V5l12-2v13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export default function AboutPage() {
  useEffect(() => {
    setPageSEO({
      title: 'درباره یزدان رضوانی | YAZDAN MUSIC',
      description: 'با یزدان رضوانی، خواننده و هنرمند موسیقی، بیشتر آشنا شوید. زندگی هنری، معرفی و مسیر موسیقی یزدان.',
      path: '/about',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: 'یزدان رضوانی',
        alternateName: ['Yazdan Rezvani', 'Yazdan', 'یزدان موزیک'],
        description: 'خواننده و هنرمند موسیقی',
        image: 'https://artist-music-website.onrender.com/yazdangi.webp',
        url: 'https://artist-music-website.onrender.com/about',
        sameAs: ['https://www.instagram.com/yazdan__rezvani/', 'https://t.me/yazdan_rezvani'],
      },
    })
  }, [])

  return (
    <main className="about-page">
      <SiteHeader />
      <section className="about-hero">
        <header className="about-heading">
        
          <h1>
            ABOUT
            <span>THE ARTIST</span>
          </h1>
          <p>درباره من </p>
          <div className="about-heading-line" />
        </header>

        <div className="about-content">
          <figure className="about-photo-frame">
            <img
              className="about-photo"
              src="/yazdangi.webp"
              alt="پرتره یزدان رضوانی، خواننده و هنرمند موسیقی"
              loading="eager"
              decoding="async"
            />
          </figure>

          <article className="about-info" dir="rtl">
            <div className="about-info-top">
              <span className="about-card-label">ABOUT THE ARTIST</span>
              <MusicNoteIcon />
            </div>
            <h2>Yazdan</h2>
            <div className="about-card-line" />
            <p>
             
            </p>
            <Link className="about-music-link" to="/music">
              موزیک ها 
            </Link>
          </article>
        </div>

        <div className="about-bottom">
          <span>YAZDAN REZVANI</span>
          <span className="about-bottom-line" />
          <span> / ARTIST PROFILE</span>
        </div>
      </section>
    </main>
  )
}
