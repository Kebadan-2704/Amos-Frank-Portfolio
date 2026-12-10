import { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import './Preloader.css';
import { usePortfolioData } from '../context/DataContext';
import { artistInfo as staticArtistInfo } from '../data/tracks';

const CURTAIN_EASE = [0.77, 0, 0.175, 1];

const Preloader = ({ onComplete }) => {
  const { artistInfo: firestoreArtist } = usePortfolioData();
  const artistInfo = firestoreArtist || staticArtistInfo;
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('loading'); // loading -> reveal -> exit
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishPreloader = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current?.();
  };

  // Memoize random values to prevent jitter on re-render
  const barValues = useMemo(() => [...Array(5)].map((_, i) => ({
    maxH: 25 + Math.random() * 35,
    dur: 0.5 + Math.random() * 0.3,
    del: i * 0.08,
  })), []);

  const particleValues = useMemo(() => [...Array(12)].map((_, i) => ({
    startX: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
    startY: (typeof window !== 'undefined' ? window.innerHeight : 800) + 50,
    scale: Math.random() * 0.5 + 0.5,
    rotate: 180 + Math.random() * 180,
    driftX: Math.random() * 100 - 50,
    dur: 2.5 + Math.random() * 2,
    del: i * 0.3,
  })), []);

  useEffect(() => {
    completedRef.current = false;
    let current = 0;
    let revealTimeout;
    let exitTimeout;
    let fallbackTimeout;

    const timer = setInterval(() => {
      current = Math.min(current + Math.random() * 10 + 4, 100);
      setProgress(current);

      if (current >= 100) {
        clearInterval(timer);
        revealTimeout = setTimeout(() => setPhase('reveal'), 850);
        exitTimeout = setTimeout(() => {
          setPhase('exit');
          fallbackTimeout = setTimeout(finishPreloader, 1000);
        }, 1250);
      }
    }, 42);

    return () => {
      clearInterval(timer);
      clearTimeout(revealTimeout);
      clearTimeout(exitTimeout);
      clearTimeout(fallbackTimeout);
    };
  }, []);

  const isRevealingOrExiting = phase === 'reveal' || phase === 'exit';
  const isExiting = phase === 'exit';

  return (
    <div
      className={`preloader${isExiting ? ' preloader--exiting' : ''}`}
      aria-hidden="true"
    >
      {/* Split Cinematic Stage Curtains */}
      <motion.div
        className={`preloader-curtain preloader-curtain-top${isRevealingOrExiting ? ' is-lit' : ''}`}
        initial={{ y: '0%' }}
        animate={{ y: isExiting ? '-102%' : '0%' }}
        transition={{ duration: 0.78, ease: CURTAIN_EASE }}
        onAnimationComplete={() => {
          if (phase === 'exit') finishPreloader();
        }}
      >
        <div className="preloader-curtain-backdrop">
          <div className="preloader-grid-bg" />
          <div className="preloader-radial-glow" />
        </div>
      </motion.div>

      <motion.div
        className={`preloader-curtain preloader-curtain-bottom${isRevealingOrExiting ? ' is-lit' : ''}`}
        initial={{ y: '0%' }}
        animate={{ y: isExiting ? '102%' : '0%' }}
        transition={{ duration: 0.78, ease: CURTAIN_EASE }}
      >
        <div className="preloader-curtain-backdrop preloader-curtain-backdrop--bottom">
          <div className="preloader-grid-bg" />
          <div className="preloader-radial-glow" />
        </div>
      </motion.div>

      {/* Center Crimson Light Seam */}
      <motion.div
        className="preloader-seam"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={
          isExiting
            ? { scaleX: 1, opacity: 0 }
            : isRevealingOrExiting
              ? { scaleX: 1, opacity: 1 }
              : { scaleX: 0, opacity: 0 }
        }
        transition={{ duration: isExiting ? 0.25 : 0.36, ease: [0.4, 0, 0.2, 1] }}
      />

      {/* Floating particles across full viewport */}
      <motion.div
        className="preloader-particles"
        animate={{ opacity: isRevealingOrExiting ? 0 : 1 }}
        transition={{ duration: 0.3 }}
      >
        {particleValues.map((pv, i) => (
          <motion.div
            key={i}
            className="preloader-particle"
            initial={{
              x: pv.startX,
              y: pv.startY,
              opacity: 0,
              scale: pv.scale,
            }}
            animate={{
              y: -50,
              opacity: [0, 0.6, 0],
              rotate: [0, pv.rotate],
              x: `+=${pv.driftX}`,
            }}
            transition={{
              duration: pv.dur,
              repeat: Infinity,
              delay: pv.del,
              ease: 'linear',
            }}
          >
            {['♪', '♫', '♬', '🎵'][i % 4]}
          </motion.div>
        ))}
      </motion.div>

      {/* Foreground Stage Content */}
      <motion.div
        className="preloader-stage"
        initial={{ opacity: 1, scale: 1, y: 0 }}
        animate={
          isRevealingOrExiting
            ? { opacity: 0, scale: 0.94, y: -16 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 0.34, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Pulsing rings and circular image */}
        <div className="preloader-avatar-container">
          <motion.div className="preloader-spin-ring preloader-ring-1" animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }} />
          <motion.div className="preloader-spin-ring preloader-ring-2" animate={{ rotate: -360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }} />
          <motion.div className="preloader-avatar-wrapper" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7, ease: 'easeOut' }}>
            <img src={artistInfo.photos.hero} className="preloader-avatar" alt={artistInfo.name} />
          </motion.div>
        </div>

        <div className="preloader-content">
          {/* Equalizer bars */}
          <div className="preloader-bars">
            {barValues.map((bv, i) => (
              <motion.div
                key={i}
                className="preloader-bar"
                animate={{ height: [4, bv.maxH, 4] }}
                transition={{ duration: bv.dur, repeat: Infinity, delay: bv.del, ease: 'easeInOut' }}
              />
            ))}
          </div>

          {/* Name */}
          <motion.div className="preloader-name-wrapper" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.65 }}>
            <h1 className="preloader-name">AMOS <span className="logo-accent">FRANK</span></h1>
          </motion.div>

          <motion.p
            className="preloader-tagline"
            initial={{ opacity: 0, letterSpacing: '20px' }}
            animate={{ opacity: 1, letterSpacing: '6px' }}
            transition={{ delay: 0.55, duration: 0.65 }}
          >
            THE MUSIC EXPERIENCE
          </motion.p>

          {/* Progress bar with glow */}
          <div className="preloader-progress-container">
            <motion.div className="preloader-progress-bar" style={{ width: `${Math.min(progress, 100)}%` }} />
            <motion.div
              className="preloader-progress-glow"
              style={{ left: `${Math.min(progress, 100)}%` }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </div>
          <motion.span
            className="preloader-progress-text"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {Math.min(Math.round(progress), 100)}%
          </motion.span>
        </div>
      </motion.div>
    </div>
  );
};

export default Preloader;
