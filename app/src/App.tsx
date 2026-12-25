import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowUpRight, Check, Copy, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { croakingTracks, deusTracks, unusedTracks, videoWorks } from './data/portfolio'
import type { Track } from './data/portfolio'
import { copy } from './i18n'
import type { Language, Notice } from './i18n'
import './App.css'

const EMAIL = 'pink.reverb@gmail.com'
const BLUESKY_URL = 'https://bsky.app/profile/ogukanba.bsky.social'
const projectMedia = [
  { id: 'deus' as const, cover: './media/images/deus-mantle.webp', tracks: deusTracks },
  { id: 'croaking' as const, cover: './media/images/croaking-hill.webp', tracks: croakingTracks },
  { id: 'unused' as const, cover: './media/images/unused-music.webp', tracks: unusedTracks },
]

function formatTime(value: number) {
  if (!Number.isFinite(value)) return '0:00'
  const minutes = Math.floor(value / 60)
  const seconds = Math.floor(value % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
}

function Artwork({ track, className }: { track: Track; className: string }) {
  return (
    <div className={`${className} ${track.tone}`} aria-hidden="true">
      {track.cover ? <img src={track.cover} alt="" /> : <span />}
    </div>
  )
}

function SoundtrackList({
  tracks,
  activeId,
  isPlaying,
  onPlay,
  listen,
  pause,
}: {
  tracks: Track[]
  activeId: string | null
  isPlaying: boolean
  onPlay: (track: Track) => void
  listen: (title: string) => string
  pause: (title: string) => string
}) {
  return (
    <div className="soundtrack-list">
      {tracks.map((track) => {
        const isCurrentPlaying = activeId === track.id && isPlaying
        return (
          <button
            className={`soundtrack-row ${activeId === track.id ? 'is-active' : ''}`}
            type="button"
            key={track.id}
            onClick={() => onPlay(track)}
            aria-label={isCurrentPlaying ? pause(track.title) : listen(track.title)}
          >
            <span className="soundtrack-icon" aria-hidden="true">
              {isCurrentPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            </span>
            <span className="soundtrack-title">{track.title}</span>
            <span className="soundtrack-length">{track.length}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function App() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const kittenAudioRef = useRef<HTMLAudioElement>(null)
  const creditsRef = useRef<HTMLDialogElement>(null)
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({})
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('ogukanba-language') === 'en' ? 'en' : 'ru')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [notice, setNotice] = useState<Notice>('')

  const text = copy[language]
  const allTracks = [...deusTracks, ...croakingTracks, ...unusedTracks]
  const activeTrack = allTracks.find((track) => track.id === activeId) ?? null
  const activeProject = activeTrack ? text.projects[activeTrack.project] : null
  const activeSubtitle = activeTrack && activeProject
    ? activeTrack.project === 'unused' ? activeProject.title : `${activeProject.title} · ${activeProject.subtitle}`
    : ''
  const noticeText = notice ? text.notices[notice] : ''

  useEffect(() => {
    document.documentElement.lang = language
    document.title = 'Ogukanba — Sound design portfolio'
    localStorage.setItem('ogukanba-language', language)
  }, [language])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const pauseVideos = (except?: HTMLVideoElement) => {
    Object.values(videoRefs.current).forEach((video) => {
      if (video && video !== except) video.pause()
    })
  }

  const playTrack = (track: Track) => {
    const audio = audioRef.current
    if (!audio) return
    pauseVideos()

    if (activeId === track.id) {
      if (audio.paused) {
        void audio.play().catch(() => setNotice('playError'))
      } else {
        audio.pause()
      }
      return
    }

    setActiveId(track.id)
    setCurrentTime(0)
    setDuration(0)
    audio.src = track.src
    audio.load()
    void audio.play().catch(() => setNotice('playError'))
  }

  const handleVideoPlay = (current: HTMLVideoElement) => {
    audioRef.current?.pause()
    pauseVideos(current)
  }

  const togglePlayback = () => {
    if (activeTrack) playTrack(activeTrack)
  }

  const closePlayer = () => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    setActiveId(null)
    setCurrentTime(0)
    setDuration(0)
    setIsPlaying(false)
  }

  const seek = (value: number) => {
    const audio = audioRef.current
    if (!audio) return
    audio.currentTime = value
    setCurrentTime(value)
  }

  const toggleMute = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = !audio.muted
    setIsMuted(audio.muted)
  }

  const playKittenSound = () => {
    const sound = kittenAudioRef.current
    if (!sound) return
    sound.currentTime = 0
    void sound.play().catch(() => setNotice('playError'))
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setNotice('copied')
    } catch {
      setNotice('copyError')
    }
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#about">{text.skip}</a>

      <header className="site-header" id="top">
        <div className="topline">
          <a className="wordmark" href="#top" aria-label={text.topLabel}>Ogukanba</a>
          <nav className="main-nav" aria-label={text.navLabel}>
            <a href="#about">{text.nav.about}</a>
            <a href="#sound">{text.nav.sound}</a>
            <a href="#music">{text.nav.music}</a>
          </nav>
          <div className="language-switch" role="group" aria-label={text.languageLabel}>
            {(['ru', 'en'] as const).map((option) => (
              <button
                type="button"
                key={option}
                lang={option}
                aria-pressed={language === option}
                onClick={() => setLanguage(option)}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="masthead">
          <img className="masthead-image" src="./media/images/night-city.webp" alt={text.cityAlt} width="1600" height="1066" />
          <div className="masthead-content">
            <h1><span>Sound-design</span><span>Portfolio</span></h1>
          </div>
          <button className="kitten-sleep" type="button" onClick={playKittenSound} aria-label={text.playKitten}>
            <img src="./media/images/kitten-sleep.gif" alt="" width="90" height="55" />
          </button>
        </div>
      </header>

      <main>
        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="about-photo">
            <img src="./media/images/ogukanba.webp" alt={text.avatarAlt} width="420" height="512" />
          </div>
          <div className="about-intro">
            <h2 id="about-title">{text.aboutTitle}</h2>
            <p>{text.aboutText}</p>
          </div>
          <div className="about-offer">
            <h3>{text.aboutOfferTitle}</h3>
            <ul>
              {text.aboutOffer.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div className="about-details">
            <h3>{text.aboutDetailsTitle}</h3>
            {text.aboutDetails.map((item) => <p key={item}>{item}</p>)}
          </div>
          <div className="about-contact">
            <h3>{text.aboutContactTitle}</h3>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={BLUESKY_URL} target="_blank" rel="noreferrer" aria-label={text.blueskyLabel}>
              <img className="bluesky-icon" src="./icons/bluesky.svg" alt="" width="20" height="20" />
              <span>{text.bluesky}</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="sound-section" id="sound" aria-labelledby="sound-title">
          <div className="section-title on-dark">
            <h2 id="sound-title">{text.soundTitle}</h2>
          </div>

          <div className="video-list">
            {videoWorks.map((video) => (
              <article className="sound-card" key={video.id}>
                <video
                  ref={(element) => { videoRefs.current[video.id] = element }}
                  className="inline-video"
                  src={video.src}
                  poster={video.poster}
                  controls
                  playsInline
                  preload="none"
                  aria-label={`${video.title}: ${text.videos[video.id]}`}
                  onPlay={(event) => handleVideoPlay(event.currentTarget)}
                  onError={() => setNotice('videoError')}
                />
                <div className="sound-card-caption">
                  <div>
                    <h3>{video.title}</h3>
                    <p>{text.videos[video.id]}</p>
                  </div>
                  <span className="video-duration">{video.length}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="music-section" id="music" aria-labelledby="music-title">
          <div className="section-title">
            <h2 id="music-title">{text.musicTitle}</h2>
          </div>

          <div className="music-projects">
            {projectMedia.map((media) => {
              const project = text.projects[media.id]
              return (
                <article className="music-project" key={media.id}>
                  <div className="music-cover">
                    <img src={media.cover} alt={project.alt} />
                  </div>
                  <div className="music-content">
                    <div className="music-project-title">
                      <div>
                        <h3>{project.title}</h3>
                        {project.subtitle && <p>{project.subtitle}</p>}
                      </div>
                      <span>{text.trackCount(media.tracks.length)}</span>
                    </div>
                    <SoundtrackList
                      tracks={media.tracks}
                      activeId={activeId}
                      isPlaying={isPlaying}
                      onPlay={playTrack}
                      listen={text.listen}
                      pause={text.pauseTrack}
                    />
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="footer-brand">
          <a className="wordmark" href="#top" aria-label={text.topLabel}>Ogukanba</a>
          <button className="credits-open" type="button" onClick={() => creditsRef.current?.showModal()}>
            {text.credits.title}
          </button>
        </div>
        <p>{text.footerContact}</p>
        <div className="footer-contact">
          <a className="email-link" href={`mailto:${EMAIL}`}>
            {EMAIL}
            <ArrowUpRight size={20} aria-hidden="true" />
          </a>
          <button className="copy-button" type="button" onClick={copyEmail} aria-label={text.copyEmail}>
            {notice === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
            <span>{notice === 'copied' ? text.copied : text.copy}</span>
          </button>
        </div>
      </footer>

      <dialog
        ref={creditsRef}
        className="credits-dialog"
        aria-labelledby="credits-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="credits-dialog-inner">
          <button className="credits-close" type="button" onClick={() => creditsRef.current?.close()} aria-label={text.credits.close}>
            <X size={20} aria-hidden="true" />
          </button>
          <h2 id="credits-title">{text.credits.title}</h2>
          <dl className="credits-list">
            <div>
              <dt>{text.credits.photos}</dt>
              <dd>Hanna Lazar, Namroud Gorguis, 1SPEED</dd>
            </div>
            <div>
              <dt>{text.credits.fonts}</dt>
              <dd>Ithaca, KiyosunaSans</dd>
            </div>
            <div>
              <dt>{text.credits.catSound}</dt>
              <dd>Noisecreations</dd>
            </div>
          </dl>
        </div>
      </dialog>

      {activeTrack && (
        <div className="player" role="region" aria-label={text.playerLabel}>
          <Artwork track={activeTrack} className="player-art" />
          <div className="player-track">
            <strong>{activeTrack.title}</strong>
            <span>{activeSubtitle}</span>
          </div>
          <button className="player-control" type="button" onClick={togglePlayback} aria-label={isPlaying ? text.pause : text.resume}>
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>
          <span className="player-time">{formatTime(currentTime)}</span>
          <input
            className="player-seek"
            type="range"
            min="0"
            max={duration || 1}
            step="0.05"
            value={Math.min(currentTime, duration || 1)}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label={text.seek}
            style={{ '--progress': `${duration ? (currentTime / duration) * 100 : 0}%` } as CSSProperties}
          />
          <span className="player-time player-duration">{formatTime(duration)}</span>
          <button className="player-control player-mute" type="button" onClick={toggleMute} aria-label={isMuted ? text.unmute : text.mute}>
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <button className="player-control player-close" type="button" onClick={closePlayer} aria-label={text.closePlayer}>
            <X size={18} />
          </button>
        </div>
      )}

      <audio ref={kittenAudioRef} src="./media/audio/kitten.mp3" preload="auto" onError={() => setNotice('audioError')} />

      <audio
        className="portfolio-audio"
        ref={audioRef}
        preload="none"
        onPlay={() => { pauseVideos(); setIsPlaying(true) }}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onEnded={() => setIsPlaying(false)}
        onError={() => setNotice('audioError')}
      />

      <div className={`toast ${notice ? 'is-visible' : ''}`} role="status" aria-live="polite">{noticeText}</div>
    </div>
  )
}
