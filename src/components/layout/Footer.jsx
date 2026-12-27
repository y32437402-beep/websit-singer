import './Footer.css'

function BrandIcon({ type }) {
  if (type === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="17.5" cy="6.7" r="1" fill="currentColor" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.8 3.2a1.3 1.3 0 0 0-1.4-.2L2.7 9.9a1.3 1.3 0 0 0 .1 2.4l4.5 1.4 1.6 5.2a1.3 1.3 0 0 0 2.3.4l2.5-3.1 4.2 3.1a1.3 1.3 0 0 0 2.1-.8l2.5-13.9a1.3 1.3 0 0 0-.7-1.4ZM9.2 13.2l8.6-6.1-7.1 7.5-.4 2.5-1.1-3.9Z" />
    </svg>
  )
}

const socialLinks = [
  { type: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/yazdan__rezvani/' },
  { type: 'telegram', label: 'Telegram', href: 'https://t.me/yazdan_rezvani' },
]

export default function Footer() {
  return (
    <footer className="minimal-footer">
      <div className="footer-light" />
      <div className="footer-inner">
        <div className="footer-heading">
          <span className="footer-eyebrow">THE SOUND. THE SOUL.</span>
          <div className="footer-watermark">YAZDAN <span>MUSIC</span></div>
        </div>

        <div className="footer-bottom">
          <div className="footer-socials">
            {socialLinks.map(({ type, label, href }) => (
              <a
                key={type}
                className="footer-social-link"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open Yazdan ${label}`}
                title={label}
              >
                <BrandIcon type={type} />
              </a>
            ))}
          </div>
          <div className="footer-divider" />
          <div className="footer-meta">
            <span>ARTIST — OFFICIAL MUSIC SPACE</span>
            <span>© {new Date().getFullYear()} YAZDAN MUSIC</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
