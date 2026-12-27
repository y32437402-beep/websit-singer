import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { EffectCoverflow } from 'swiper/modules'

import 'swiper/css'
import './MusicPage.css'

import SiteHeader from '../components/layout/SiteHeader.jsx'
import { songs as fallbackSongs } from '../data/tracks.js'
import { getSongs } from '../lib/music.js'
import { setPageSEO } from '../utils/seo.js'

export default function MusicPage() {
  const navigate = useNavigate()

  const [songs, setSongs] = useState(fallbackSongs)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [notFound, setNotFound] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const swiperRef = useRef(null)
  const audioRef = useRef(null)
  const playingRef = useRef(false)
  const searchTimerRef = useRef(null)

  const activeSong = songs[activeIndex] || songs[0]

  useEffect(() => {
    let alive = true
    getSongs().then(items => { if (alive) { setSongs(items); setActiveIndex(0) } })
    return () => { alive = false }
  }, [])

  useEffect(() => {
    setPageSEO({
      title: 'آهنگ‌های یزدان رضوانی | یزدان موزیک',
      description: 'صفحه موسیقی یزدان رضوانی؛ فهرست آهنگ‌ها، پخش آثار و معرفی موسیقی‌های منتشرشده.',
      path: '/music',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'آهنگ‌های یزدان رضوانی',
        description: 'مجموعه آثار موسیقی یزدان رضوانی',
        url: 'https://artist-music-website.onrender.com/music',
        about: { '@type': 'Person', name: 'یزدان رضوانی' },
      },
    })
  }, [])

  useEffect(() => {
    playingRef.current = playing
  }, [playing])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onTime = () => {
      setCurrentTime(audio.currentTime || 0)
    }

    const onMeta = () => {
      setDuration(
        Number.isFinite(audio.duration) ? audio.duration : 0
      )
    }

    const onEnded = () => {
      const next = (activeIndex + 1) % songs.length

      setPlaying(false)
      setActiveIndex(next)
      swiperRef.current?.slideToLoop(next)
    }

    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('durationchange', onMeta)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('durationchange', onMeta)
      audio.removeEventListener('ended', onEnded)
    }
  }, [activeIndex])

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        window.clearTimeout(searchTimerRef.current)
      }

      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [])

  const format = value =>
    `${Math.floor((value || 0) / 60)
      .toString()
      .padStart(2, '0')}:${Math.floor((value || 0) % 60)
      .toString()
      .padStart(2, '0')}`

  const changeTrack = index => {
    if (!songs[index] || index === activeIndex) return

    const keepPlaying = playingRef.current

    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }

    setCurrentTime(0)
    setDuration(0)
    setActiveIndex(index)
    setPlaying(false)

    if (
      swiperRef.current &&
      swiperRef.current.realIndex !== index
    ) {
      swiperRef.current.slideToLoop(index)
    }

    if (keepPlaying) {
      window.setTimeout(async () => {
        const audio = audioRef.current

        if (audio && songs[index]?.audio) {
          try {
            await audio.play()
            setPlaying(true)
          } catch {
            setPlaying(false)
          }
        }
      }, 80)
    }
  }

  const search = value => {
    setQuery(value)

    if (searchTimerRef.current) {
      window.clearTimeout(searchTimerRef.current)
    }

    setNotFound(false)

    if (!value.trim()) return

    searchTimerRef.current = window.setTimeout(() => {
      const term = value.trim().toLowerCase()

      const found = songs.findIndex(
        song =>
          song.title.toLowerCase().includes(term) ||
          song.slug.toLowerCase().includes(term)
      )

      if (found < 0) {
        setNotFound(true)
        return
      }

      setNotFound(false)

      swiperRef.current?.slideToLoop(found, 700)
      changeTrack(found)
    }, 1000)
  }

  const toggle = async () => {
    const audio = audioRef.current

    if (!audio || !activeSong?.audio) return

    try {
      if (audio.paused) {
        await audio.play()
        setPlaying(true)
      } else {
        audio.pause()
        setPlaying(false)
      }
    } catch {
      setPlaying(false)
    }
  }

  const step = direction => {
    if (!songs.length) return

    changeTrack(
      (activeIndex + direction + songs.length) % songs.length
    )
  }

  if (!activeSong) {
    return (
      <main className="music-page page-shell">
        <SiteHeader />

        <section className="music-intro" dir="ltr">
          <h1>
            MUSIC<span className="heading-dot">.</span>
          </h1>
        </section>

        <p className="coverflow-not-found">
          هنوز آهنگی اضافه نشده است.
        </p>
      </main>
    )
  }

  return (
    <main className="music-page page-shell">
      <SiteHeader />

      <section className="music-intro" dir="ltr">
    

        <h1>
          MUSIC<span className="heading-dot"></span>
        </h1>

        <div className="intro-bottom">
     
        </div>
      </section>

      <section
        className="music-reference-layout"
        aria-label="Music player"
      >
        <div className="album-cover">
          <div className="music-carousel-viewport">
            <Swiper
              className="music-swiper"
              modules={[EffectCoverflow]}
              effect="coverflow"
              centeredSlides
              initialSlide={0}
              slidesPerView="auto"
              grabCursor
              spaceBetween={40}
              speed={650}
              loop={songs.length > 2}
              watchOverflow
              observer
              observeParents
              coverflowEffect={{
                rotate: 25,
                stretch: 0,
                depth: 50,
                modifier: 1,
                slideShadows: false
              }}
              onSwiper={swiper => {
                swiperRef.current = swiper
                swiper.slideToLoop(activeIndex, 0)
              }}
              onSlideChange={swiper => {
                const index = swiper.realIndex

                if (index === activeIndex || !songs[index]) return

                const keep = playingRef.current

                if (audioRef.current) {
                  audioRef.current.pause()
                  audioRef.current.currentTime = 0
                }

                setCurrentTime(0)
                setDuration(0)
                setActiveIndex(index)
                setPlaying(false)

                if (keep && songs[index]?.audio) {
                  const audio = audioRef.current

                  window.setTimeout(() => {
                    audio
                      ?.play()
                      .then(() => setPlaying(true))
                      .catch(() => setPlaying(false))
                  }, 100)
                }
              }}
            >
              {songs.map((song, index) => (
                <SwiperSlide
                  className="music-swiper-slide"
                  key={song.slug}
                >
                  <button
                    className="music-cover-button"
                    type="button"
                    onClick={() => {
                      if (index === activeIndex) {
                        navigate(`/music/${song.slug}`)
                      } else {
                        changeTrack(index)
                      }
                    }}
                    aria-label={
                      index === activeIndex
                        ? `Open ${song.title}`
                        : `Select ${song.title}`
                    }
                  >
                    <span
                      className={`music-cover-art music-cover-art-${index % 3}`}
                    >
                      {song.cover ? (
                        <img src={song.cover} alt="" />
                      ) : (
                        <span className="music-cover-monogram">
                          A<span>.</span>
                        </span>
                      )}

                      <span className="music-cover-overlay">
                        <span className="music-cover-open">↗</span>
                      </span>

                      <span className="music-cover-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </span>
                  </button>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>

        <div className="music-player music-reference-player" dir="ltr">
          <h2>{activeSong.title}</h2>

          <p>Independent release</p>

          <audio
            ref={audioRef}
            src={activeSong.audio || undefined}
            preload="metadata"
          />

          <input
            className="music-reference-progress"
            type="range"
            min="0"
            max={duration || 0}
            step=".1"
            value={Math.min(currentTime, duration || 0)}
            disabled={!duration}
            onChange={event => {
              if (audioRef.current) {
                const time = Number(event.target.value)

                audioRef.current.currentTime = time
                setCurrentTime(time)
              }
            }}
            aria-label="Track progress"
          />

          <div className="music-reference-time">
            <span>{format(currentTime)}</span>

            <span>
              {duration
                ? format(duration)
                : activeSong.duration}
            </span>
          </div>

          <div className="controls">
            <button
              className="backward"
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous track"
            >
              ‹
            </button>

            <button
              className="play-pause-btn"
              type="button"
              onClick={toggle}
              disabled={!activeSong.audio}
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? 'Ⅱ' : '▶'}
            </button>

            <button
              className="forward"
              type="button"
              onClick={() => step(1)}
              aria-label="Next track"
            >
              ›
            </button>
          </div>
        </div>

        <label className="coverflow-search">
          <span>پیدا کردن اهنگ</span>

          <input
            value={query}
            onChange={event => search(event.target.value)}
            placeholder="Search by title..."
            aria-label="Search tracks"
          />

          <span className="coverflow-search-icon">⌕</span>
        </label>

        {notFound && (
          <p className="coverflow-not-found" role="status">
            پیدا نشد
          </p>
        )}
      </section>
    </main>
  )
}