import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SiteHeader from '../components/layout/SiteHeader.jsx'
import AudioReactiveScene from '../components/AudioReactiveScene.jsx'
import { getSongBySlug } from '../lib/music.js'
import { setPageSEO } from '../utils/seo.js'

export default function TrackPage() {
  const { slug } = useParams()
  const [song, setSong] = useState(null)
  const [songLoaded, setSongLoaded] = useState(false)
  useEffect(() => {
    let alive = true
    setSongLoaded(false)
    getSongBySlug(slug).then(item => { if (alive) { setSong(item); setSongLoaded(true) } })
    return () => { alive = false }
  }, [slug])
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [lyricsOpen, setLyricsOpen] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const update = () => setCurrentTime(audio.currentTime || 0)
    const loaded = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const ended = () => setPlaying(false)
    audio.addEventListener('timeupdate', update)
    audio.addEventListener('loadedmetadata', loaded)
    audio.addEventListener('durationchange', loaded)
    audio.addEventListener('ended', ended)
    return () => {
      audio.removeEventListener('timeupdate', update)
      audio.removeEventListener('loadedmetadata', loaded)
      audio.removeEventListener('durationchange', loaded)
      audio.removeEventListener('ended', ended)
    }
  }, [song])

  useEffect(() => { setPlaying(false); setCurrentTime(0); setDuration(0) }, [slug])

  useEffect(() => {
    if (!song) return

    const isPlaceholder =
      song.published !== true ||
      !song.audio ||
      !song.cover ||
      /^TRACK\s+\d+$/i.test(song.title) ||
      /codepen|sample/i.test(`${song.releaseDate || ''} ${song.description || ''}`) ||
      /soundhelix/i.test(song.audio || '')

    setPageSEO({
      title: `${song.title} | صفحه موسیقی یزدان رضوانی`,
      description: `اطلاعات و پخش ${song.title} در وب‌سایت یزدان رضوانی و یزدان موزیک.`,
      path: `/music/${song.slug}`,
      image: song.cover || undefined,
      indexable: !isPlaceholder,
      structuredData: !isPlaceholder ? {
        '@context': 'https://schema.org',
        '@type': 'MusicRecording',
        name: song.title,
        description: song.description,
        image: song.cover || 'https://artist-music-website.onrender.com/yazdan.jpg',
        url: `https://artist-music-website.onrender.com/music/${song.slug}`,
        byArtist: { '@type': 'Person', name: 'یزدان رضوانی', alternateName: 'Yazdan' },
        inLanguage: 'fa-IR',
      } : {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${song.title} | صفحه موسیقی یزدان رضوانی`,
        url: `https://artist-music-website.onrender.com/music/${song.slug}`,
      },
    })
  }, [song])

  if (!songLoaded) return <main className="not-found"><SiteHeader /><p>در حال بارگذاری آهنگ...</p></main>
  if (!song) return <main className="not-found"><SiteHeader /><h1>TRACK NOT FOUND.</h1><Link to="/music">بازگشت به اهنگ ها ↗</Link></main>

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio || !song.audio) return
    if (!audio.paused) { audio.pause(); setPlaying(false) }
    else {
      try { await audio.play(); setPlaying(true) }
      catch { setPlaying(false) }
    }
  }

  const format = value => {
    if (!Number.isFinite(value)) return '00:00'
    return `${Math.floor(value / 60).toString().padStart(2, '0')}:${Math.floor(value % 60).toString().padStart(2, '0')}`
  }

  return (
    <main className="song-page">
      <section className="song-hero">
        <SiteHeader song />
        <AudioReactiveScene audioRef={audioRef} playing={playing} onTogglePlayback={togglePlayback} trackKey={song.slug} />
        <div className="hero-shade" />
        <div className="hero-title-block">
          <p className="hero-kicker">FIND BEAUTY IN THE SPACE BETWEEN SOUND</p>
          <h1 className="track-name-title" dir="ltr">{song.title}<span className="heading-dot"></span></h1>
          <p className="hero-artist">YAZDAN REZVANI </p>
        </div>
        <div className="hero-player-wrap">
          <div className="hero-player">
            <button className="player-play-toggle" onClick={togglePlayback} disabled={!song.audio} aria-label={playing ? 'PAUSE TRACK' : 'PLAY TRACK'} title={playing ? 'PAUSE' : 'PLAY'}>
              <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
            </button>
            <div className="player-track">
              <div className="player-times"><span>{format(currentTime)}</span><span>{duration ? format(duration) : song.duration}</span></div>
              <input className="player-seek" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} disabled={!duration} aria-label="Seek through track"
                onChange={event => { const nextTime = Number(event.target.value); if (audioRef.current) { audioRef.current.currentTime = nextTime; setCurrentTime(nextTime) } }} />
            </div>
            {song.audio && <a className="download-button" href={song.audio} download={`${song.slug}.audio`} aria-label="DOWNLOAD TRACK"><span>DOWNLOAD</span></a>
              <span>DOWNLOAD</span>}
          </div>
        </div>
      </section>
      <audio ref={audioRef} src={song.audio || undefined} crossOrigin="anonymous" preload="auto" loop={false} />
      <div className="song-lower-content" dir="ltr">
        <figure className="song-cover-card">
          <div className="song-cover-frame">
            {song.cover ? <img src={song.cover} alt={`${song.title} cover artwork`} /> : <div className="cover-placeholder"><span className="cover-monogram">A.</span><span className="cover-title">{song.title}</span></div>}
          </div>
          <figcaption className="cover-caption-title">{song.title}</figcaption>
        </figure>
        <section className="lyrics-section" aria-label="Track lyrics">
          <button className="lyrics-disclosure-trigger" type="button" aria-expanded={lyricsOpen} onClick={() => setLyricsOpen(open => !open)}>
            <span className="lyrics-preview">{(song.lyrics || '').slice(0, 150)}{(song.lyrics || '').length > 150 ? '…' : ''}</span>
            <span className="lyrics-toggle-label">{lyricsOpen ? 'بستن' : 'متن اهنگ'}<span className={lyricsOpen ? 'is-open' : ''} aria-hidden="true"></span></span>
          </button>
          <div className={`lyrics-expand ${lyricsOpen ? 'is-open' : ''}`} aria-hidden={!lyricsOpen}><div className="lyrics-full"><p>{song.lyrics || 'متن این آهنگ هنوز منتشر نشده است.'}</p></div></div>
        </section>
      </div>
      <footer className="page-footer"><span>© {new Date().getFullYear()} ARTIST</span><span>{playing ? 'SOUND IN MOTION' : 'MADE TO BE HEARD'}</span></footer>
    </main>
  )
}
