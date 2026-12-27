import { Link, useLocation } from 'react-router-dom'
import './SiteHeader.css'

export default function SiteHeader({ song = false }) {
  const { pathname } = useLocation()

  const isActive = (path) =>
    path === '/music'
      ? pathname.startsWith('/music')
      : pathname === path

  return (
    <header className={`site-header ${song ? 'song-site-header' : ''}`}>

      <Link className="wordmark" to="/">
        Yazdan<span>)</span>
      </Link>

      <nav className="main-nav" aria-label="منوی اصلی" dir="rtl">
        <Link className={isActive('/') ? 'active' : ''} to="/">
         یزدان
        </Link>

        <Link className={isActive('/about') ? 'active' : ''} to="/about">
          درباره من
        </Link>

        <Link className={isActive('/music') ? 'active' : ''} to="/music">
          آهنگ‌ها
        </Link>

        <Link className={isActive('/contact') ? 'active' : ''} to="/contact">
          ارتباط
        </Link>
      </nav>

      {!song && (
        <span className="header-index">
         
        </span>
      )}

    </header>
  )
}