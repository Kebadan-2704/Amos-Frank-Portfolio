import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { FaPlay, FaTimes, FaYoutube, FaChevronLeft, FaChevronRight, FaMusic, FaSpotify, FaExternalLinkAlt, FaHeadphones } from 'react-icons/fa';
import { youtubeVideos as staticVideos, spotifyTracks as staticSpotify, getThumbnail, featuredVideoId as staticFeaturedId, artistInfo as staticArtistInfo } from '../data/tracks';
import { usePortfolioData } from '../context/DataContext';
import useIsHoverDevice from '../hooks/useIsHoverDevice';
import LazyYouTube from './LazyYouTube';
import analytics from '../utils/analytics';
import './MusicPage.css';

const categories = [
  { key: 'all', label: 'All', icon: <FaMusic /> },
  { key: 'spotify', label: 'Spotify', icon: <FaSpotify /> },
  { key: 'original', label: 'Originals', icon: <FaYoutube /> },
];

const MusicPage = () => {
  const { youtubeVideos: fsVideos, spotifyTracks: fsSpotify, featuredVideoId: fsFeaturedId, artistInfo: fsArtistInfo } = usePortfolioData();
  const youtubeVideos = fsVideos || staticVideos;
  const spotifyTracks = fsSpotify || staticSpotify;
  const artistInfo = fsArtistInfo || staticArtistInfo;
  const [activeTab, setActiveTab] = useState('all');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [featuredVideo, setFeaturedVideo] = useState(fsFeaturedId || staticFeaturedId);
  const [activePreviewId, setActivePreviewId] = useState(null);
  const [failedCovers, setFailedCovers] = useState({});
  const [showCount, setShowCount] = useState(9);
  const carouselRef = useRef(null);
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const isHover = useIsHoverDevice();

  useEffect(() => {
    if (fsFeaturedId) {
      setFeaturedVideo(fsFeaturedId);
    }
  }, [fsFeaturedId]);

  const filteredVideos = activeTab === 'all'
    ? youtubeVideos
    : youtubeVideos.filter(v => v.category === activeTab);

  const featured = youtubeVideos.find(v => v.id === featuredVideo) || youtubeVideos[0];

  const scrollCarousel = (dir) => {
    if (carouselRef.current) {
      const step = Math.min(300, (carouselRef.current.clientWidth || 290) + 10);
      carouselRef.current.scrollBy({ left: dir * step, behavior: 'smooth' });
    }
  };

  const closeModal = useCallback(() => {
    setSelectedVideo(null);
  }, []);

  // Keyboard support for modal: Escape to close, focus trap
  useEffect(() => {
    if (!selectedVideo) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
      if (e.key === 'Tab' && closeButtonRef.current) {
        e.preventDefault();
        closeButtonRef.current.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeButtonRef.current?.focus(), 100);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedVideo, closeModal]);

  const renderSpotifySection = (inline = false) => (
    <motion.div
      className={`music-spotify${inline ? ' music-spotify--inline' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="spotify-section-header">
        <h3 className="music-section-label music-section-label--spotify">
          <FaSpotify /> Spotify Releases
        </h3>
        <span className="spotify-count-pill">
          {spotifyTracks.length} {spotifyTracks.length === 1 ? 'Release' : 'Releases'} • Streaming
        </span>
      </div>

      <div className="spotify-grid">
        {spotifyTracks.map((track, i) => {
          const isPreviewing = activePreviewId === track.id;
          const hasCover = Boolean(track.cover) && !failedCovers[track.id];
          const trackNum = String(i + 1).padStart(2, '0');

          return (
            <article
              key={track.id}
              className={`spotify-release-card${isPreviewing ? ' is-previewing' : ''}`}
              style={{ animation: `fadeUp 0.4s ease ${i * 0.1}s both` }}
            >
              {hasCover && (
                <div
                  className="spotify-card-backdrop"
                  style={{ backgroundImage: `url(${track.cover})` }}
                  aria-hidden="true"
                />
              )}

              <div className="spotify-card-stage">
                <div className="spotify-card-top">
                  <span className="spotify-track-index">{trackNum}</span>
                  <span className="spotify-brand-chip">
                    <FaSpotify aria-hidden="true" /> Spotify
                  </span>
                </div>

                <div className="spotify-sleeve-wrap">
                  <div className="spotify-vinyl-disc" aria-hidden="true" />
                  <div className="spotify-cover-frame">
                    {hasCover ? (
                      <img
                        src={track.cover}
                        alt={`${track.title} cover art`}
                        className="spotify-cover-img"
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setFailedCovers((prev) => ({ ...prev, [track.id]: true }))
                        }
                      />
                    ) : (
                      <div className="spotify-cover-fallback">
                        <FaSpotify />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="spotify-card-body">
                <h4 className="spotify-card-title">{track.title}</h4>
                <p className="spotify-card-meta">
                  {track.artist || artistInfo.name} • {track.type || 'Single'}
                </p>

                <div className="spotify-card-actions">
                  <a
                    href={`https://open.spotify.com/track/${track.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => analytics.clickSpotifyTrack(track)}
                    className="spotify-listen-btn"
                  >
                    <FaPlay className="spotify-listen-play-icon" aria-hidden="true" />
                    <span>Listen on Spotify</span>
                    <FaExternalLinkAlt className="spotify-listen-ext-icon" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    className={`spotify-preview-btn${isPreviewing ? ' active' : ''}`}
                    aria-expanded={isPreviewing}
                    aria-label={isPreviewing ? `Hide preview for ${track.title}` : `Preview ${track.title}`}
                    onClick={() =>
                      setActivePreviewId((prev) => (prev === track.id ? null : track.id))
                    }
                  >
                    <FaHeadphones aria-hidden="true" />
                    <span>{isPreviewing ? 'Hide' : 'Preview'}</span>
                  </button>
                </div>
              </div>

              {isPreviewing && (
                <div className="spotify-preview-embed">
                  <iframe
                    title={`Spotify Preview: ${track.title}`}
                    src={`https://open.spotify.com/embed/track/${track.id}?theme=0`}
                    width="100%"
                    height="152"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </motion.div>
  );

  return (
    <section id="music" className="music-page" ref={ref}>
      <div className="container">
        {/* Header */}
        <motion.div className="section-header" initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
          <p className="section-subtitle">Explore</p>
          <h2 className="section-title">My <span className="accent">Music</span></h2>
          <p className="section-description">Dive into the complete collection of tracks, music videos, and collaborations.</p>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div className="music-filters" role="tablist" aria-label="Filter music by category" initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.2, duration: 0.5 }}>
          {categories.map(cat => (
            <button
              key={cat.key}
              role="tab"
              aria-selected={activeTab === cat.key}
              className={`music-filter-btn ${activeTab === cat.key ? 'active' : ''}`}
              onClick={() => { setActiveTab(cat.key); setShowCount(9); }}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </motion.div>

        {activeTab === 'spotify' ? (
          renderSpotifySection(false)
        ) : (
          <>
            {/* Featured Video Player */}
            <motion.div className="music-featured" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <div className="featured-player">
                <LazyYouTube
                  key={featuredVideo}
                  videoId={featuredVideo}
                  title={featured?.title || 'Featured Video'}
                  autoplay={false}
                />
              </div>
              <div className="featured-info">
                <h3 className="featured-title">{featured?.title || 'Featured Track'}</h3>
                <p className="featured-artist">{featured?.artist || ''}</p>
              </div>

              {/* Horizontal Carousel */}
              <div className="carousel-wrapper">
                <button className="carousel-nav carousel-prev" onClick={() => scrollCarousel(-1)} aria-label="Previous videos"><FaChevronLeft /></button>
                <div className="carousel-track" ref={carouselRef}>
                  {youtubeVideos.map(video => (
                    <div
                      key={video.id}
                      className={`carousel-thumb ${featuredVideo === video.id ? 'active' : ''}`}
                      onClick={() => {
                        setFeaturedVideo(video.id);
                        analytics.playVideo(video);
                      }}
                    >
                      <img src={getThumbnail(video.id)} alt={`Preview of ${video.title} by ${video.artist}`} width="280" height="158" loading="lazy" decoding="async" />
                      <span className="carousel-thumb-title">{video.title}</span>
                      {featuredVideo === video.id && (
                        <div className="carousel-playing-indicator" role="status" aria-label="Now playing">
                          <span /><span /><span />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <button className="carousel-nav carousel-next" onClick={() => scrollCarousel(1)} aria-label="More videos"><FaChevronRight /></button>
              </div>
            </motion.div>

            {/* Video Grid */}
            <>
              <h3 className="music-section-label"><FaYoutube /> Music Videos</h3>
              <motion.div className="music-grid" layout>
                <AnimatePresence mode="popLayout">
                  {filteredVideos.map((video, i) => (
                    <motion.div
                      key={video.id}
                      className="music-card"
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: i * 0.04, duration: 0.4 }}
                      style={i >= showCount ? { display: 'none' } : undefined}
                      whileHover={isHover && i < showCount ? { y: -6 } : undefined}
                      onClick={() => {
                        setSelectedVideo(video);
                        analytics.openModalVideo(video);
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${video.title} - ${video.artist}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedVideo(video);
                          analytics.openModalVideo(video);
                        }
                      }}
                    >
                      <div className="music-card-thumb">
                        <img src={getThumbnail(video.id)} alt={`Watch ${video.title} - ${video.artist}`} width="480" height="270" loading="lazy" decoding="async" />
                        <div className="music-card-overlay">
                          <FaPlay className="music-card-play" />
                        </div>
                        <div className="music-card-badge" aria-hidden="true"><FaYoutube /></div>
                      </div>
                      <div className="music-card-info">
                        <h3 className="music-card-title">{video.title}</h3>
                        <p className="music-card-artist">{video.artist}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>

              {showCount < filteredVideos.length && (
                <div className="music-load-more">
                  <button className="btn btn-outline" onClick={() => setShowCount(s => s + 9)}>
                    Load More ({filteredVideos.length - showCount} remaining)
                  </button>
                </div>
              )}
            </>

            {activeTab === 'all' && renderSpotifySection(true)}
          </>
        )}

        {/* Video Modal with keyboard support */}
        <AnimatePresence>
          {selectedVideo && (
            <motion.div
              className="music-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              role="dialog"
              aria-modal="true"
              aria-label={`Playing ${selectedVideo.title}`}
              ref={modalRef}
            >
              <motion.div
                className="music-modal"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                onClick={e => e.stopPropagation()}
              >
                <button
                  className="music-modal-close"
                  onClick={closeModal}
                  ref={closeButtonRef}
                  aria-label="Close video"
                >
                  <FaTimes />
                </button>
                <div className="music-modal-player">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${selectedVideo.id}?autoplay=1&rel=0`}
                    title={selectedVideo.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div className="music-modal-info">
                  <h3>{selectedVideo.title}</h3>
                  <p>{selectedVideo.artist}</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default MusicPage;
