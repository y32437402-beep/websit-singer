import { useEffect, useState } from 'react'
import { setPageSEO } from '../utils/seo.js'
import SiteHeader from '../components/layout/SiteHeader.jsx'
import './Contact.css'

const CONTACTS = [
  {
    id: 'instagram',
    value: '@yazdan__rezvani',
    href: 'https://www.instagram.com/yazdan__rezvani/',
  },
  {
    id: 'telegram',
    value: '@yazdan_rezvani',
    href: 'https://t.me/yazdan_rezvani',
  },
]

function ContactIcon({ type }) {
  if (type === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" className="icon-fill" />
      </svg>
    )
  }

  if (type === 'telegram') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m21 3-7.2 18-3.8-7.2L3 10.5 21 3Z" />
        <path d="m10 13.8 5-5" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m21 3-7.2 18-3.8-7.2L3 10.5 21 3Z" />
      <path d="m10 13.8 5-5" />
    </svg>
  )
}

function CopyIcon({ copied }) {
  return copied ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12 4 4L19 6" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="8" y="8" width="13" height="13" rx="2" />
      <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
    </svg>
  )
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 4h6v6" />
      <path d="M20 4 10 14" />
      <path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
    </svg>
  )
}

function ContactCard({ item, onClick }) {
  return (
    <button
      type="button"
      className={`contact-card contact-card-${item.id}`}
      onClick={onClick}
      aria-label={`نمایش راه ارتباطی ${item.id}`}
    >
      <span className="contact-bloom-container">
        <span className="contact-button-main">
          <span className="contact-button-inner">
            <span className="contact-button-back" />
            <span className="contact-button-front">
              <ContactIcon type={item.id} />
            </span>
          </span>

          <span className="contact-button-glass">
            <span className="contact-button-glass-back" />
            <span className="contact-button-glass-front" />
          </span>
        </span>

        <span className="contact-bloom contact-bloom-one" />
        <span className="contact-bloom contact-bloom-two" />
      </span>
    </button>
  )
}

function ContactDetails({ item, onClose }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(item.value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch (error) {
      console.error('Copy failed:', error)
    }
  }

  return (
    <div
      className={`contact-modal contact-modal-${item.id}`}
      role="dialog"
      aria-modal="true"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="contact-modal-close"
        onClick={onClose}
        aria-label="بستن"
      >
        ×
      </button>

      <div className="contact-modal-icon">
        <ContactIcon type={item.id} />
      </div>

      <div className="contact-modal-value" dir="ltr">
        {item.value}
      </div>

      <div className="contact-modal-actions">
        <button
          type="button"
          className="contact-modal-button"
          onClick={handleCopy}
          aria-label="کپی"
        >
          <CopyIcon copied={copied} />
        </button>

        <a
          className="contact-modal-button"
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="باز کردن لینک"
        >
          <ExternalIcon />
        </a>
      </div>
    </div>
  )
}

export default function ContactPage() {
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    setPageSEO({
      title: 'ارتباط با یزدان رضوانی | اینستاگرام و تلگرام',
      description: 'راه‌های دنبال‌کردن یزدان رضوانی در اینستاگرام و کانال تلگرام رسمی یزدان موزیک.',
      path: '/contact',
    })
  }, [])

  useEffect(() => {
    if (!selected) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') setSelected(null)
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.classList.add('contact-modal-open')

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.classList.remove('contact-modal-open')
    }
  }, [selected])

  return (
    <>
      <SiteHeader />

      <main className="contact-page">
        <div className="contact-atmosphere" />

        <section className="contact-content">
          <header className="contact-hero">
            <h1>
              Let's <span>Connect.</span>
            </h1>
          </header>

          <section className="contact-grid">
            {CONTACTS.map((item) => (
              <ContactCard
                key={item.id}
                item={item}
                onClick={() => setSelected(item)}
              />
            ))}
          </section>

          <div className="contact-follow-card">
            <p>من رو در شبکه‌های اجتماعی دنبال کنید</p>
          </div>
        </section>

        {selected && (
          <div
            className="contact-overlay"
            onClick={() => setSelected(null)}
          >
            <ContactDetails
              item={selected}
              onClose={() => setSelected(null)}
            />
          </div>
        )}
      </main>
    </>
  )
}