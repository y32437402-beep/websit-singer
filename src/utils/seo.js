const SITE_NAME = 'یزدان رضوانی | YAZDAN MUSIC'
const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://artist-music-website.onrender.com').replace(/\/$/, '')
const DEFAULT_IMAGE = `${SITE_URL}/yazdan.jpg`

function upsertMeta(attribute, key, content) {
  if (!content) return
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function upsertCanonical(url) {
  let element = document.head.querySelector('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }
  element.setAttribute('href', url)
}

function upsertJsonLd(data) {
  let element = document.getElementById('page-structured-data')
  if (!element) {
    element = document.createElement('script')
    element.id = 'page-structured-data'
    element.type = 'application/ld+json'
    document.head.appendChild(element)
  }
  element.textContent = JSON.stringify(data)
}

export function setPageSEO({
  title,
  description,
  path = '/',
  image = DEFAULT_IMAGE,
  type = 'website',
  structuredData,
  indexable = true,
  keywords = 'یزدان رضوانی, یزدان موزیک, یزدان, آهنگ یزدان, موسیقی ایرانی',
}) {
  const canonical = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
  document.title = title

  upsertMeta('name', 'description', description)
  upsertMeta('name', 'keywords', keywords)
  upsertMeta('name', 'robots', `${indexable ? 'index' : 'noindex'}, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`)
  upsertMeta('property', 'og:type', type)
  upsertMeta('property', 'og:site_name', SITE_NAME)
  upsertMeta('property', 'og:title', title)
  upsertMeta('property', 'og:description', description)
  upsertMeta('property', 'og:url', canonical)
  upsertMeta('property', 'og:image', image)
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', title)
  upsertMeta('name', 'twitter:description', description)
  upsertMeta('name', 'twitter:image', image)
  upsertCanonical(canonical)

  upsertJsonLd(structuredData || {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'fa-IR',
    publisher: {
      '@type': 'Person',
      name: 'یزدان رضوانی',
      alternateName: ['Yazdan Rezvani', 'Yazdan Music', 'یزدان'],
      sameAs: ['https://www.instagram.com/yazdan__rezvani/', 'https://t.me/yazdan_rezvani'],
    },
  })
}
