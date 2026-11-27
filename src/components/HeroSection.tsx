import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, MessageCircle } from 'lucide-react';
import { WHATSAPP_CONFIG } from '../data/catalog';
import { buildWhatsAppUrl } from '../utils/order';

const TITLE_TOP = 'GARAGE'.split('');
const TITLE_BOTTOM = 'CLEAN CAR'.split('');

function syncMutedAttrs(video: HTMLVideoElement | null) {
  if (!video) return;
  video.defaultMuted = true;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  if (!video.hasAttribute('muted')) video.setAttribute('muted', '');
  if (!video.hasAttribute('playsinline')) video.setAttribute('playsinline', '');
  if (!video.hasAttribute('webkit-playsinline')) {
    video.setAttribute('webkit-playsinline', 'true');
  }
}

function configureAndPlayVideo(
  video: HTMLVideoElement,
  onBlocked: () => void,
  onPlaying: () => void,
) {
  syncMutedAttrs(video);

  if (!video.paused) {
    onPlaying();
    return;
  }

  const playPromise = video.play();
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise
      .then(() => {
        onPlaying();
      })
      .catch((err: unknown) => {
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError') {
          onBlocked();
        }
      });
  }
}

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const mediaParallaxY = useTransform(scrollY, [0, 700], [0, 70]);
  const copyOpacity = useTransform(scrollY, [0, 520], [1, 0.25]);

  const ambientVideoRef = useRef<HTMLVideoElement | null>(null);
  const mainVideoRef = useRef<HTMLVideoElement | null>(null);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [ambientVideoReady, setAmbientVideoReady] = useState(false);
  const [mainVideoReady, setMainVideoReady] = useState(false);

  const attachMainVideoRef = (el: HTMLVideoElement | null) => {
    if (el === mainVideoRef.current) return;
    mainVideoRef.current = el;
    syncMutedAttrs(el);
    if (el && !prefersReducedMotion && el.paused) {
      void el.play().catch(() => {});
    }
  };

  const attachAmbientVideoRef = (el: HTMLVideoElement | null) => {
    if (el === ambientVideoRef.current) return;
    ambientVideoRef.current = el;
    syncMutedAttrs(el);
    if (
      el &&
      !prefersReducedMotion &&
      el.paused &&
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches
    ) {
      void el.play().catch(() => {});
    }
  };

  const directWhatsAppUrl = buildWhatsAppUrl([]);

  useEffect(() => {
    const videos = [mainVideoRef.current, ambientVideoRef.current].filter(
      (v): v is HTMLVideoElement => v !== null,
    );
    if (videos.length === 0) return;

    if (prefersReducedMotion) {
      for (const video of videos) {
        video.pause();
      }
      return;
    }

    const attemptPlaybackAll = () => {
      if (mainVideoRef.current) {
        configureAndPlayVideo(
          mainVideoRef.current,
          () => setAutoplayBlocked(true),
          () => setAutoplayBlocked(false),
        );
      }
      if (
        ambientVideoRef.current &&
        window.getComputedStyle(ambientVideoRef.current).display !== 'none'
      ) {
        configureAndPlayVideo(
          ambientVideoRef.current,
          () => {},
          () => setAmbientVideoReady(true),
        );
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        attemptPlaybackAll();
      }
    };

    const handleUserUnlock = () => {
      attemptPlaybackAll();
    };

    const desktopMedia = window.matchMedia('(min-width: 1024px)');
    const handleViewportChange = () => {
      attemptPlaybackAll();
    };

    attemptPlaybackAll();

    const cleanups: Array<() => void> = [];
    for (const video of videos) {
      const onCanPlay = () => attemptPlaybackAll();
      const onEnded = () => {
        video.currentTime = 0;
        attemptPlaybackAll();
      };
      video.addEventListener('loadedmetadata', onCanPlay);
      video.addEventListener('loadeddata', onCanPlay);
      video.addEventListener('canplay', onCanPlay);
      video.addEventListener('ended', onEnded);
      cleanups.push(() => {
        video.removeEventListener('loadedmetadata', onCanPlay);
        video.removeEventListener('loadeddata', onCanPlay);
        video.removeEventListener('canplay', onCanPlay);
        video.removeEventListener('ended', onEnded);
      });
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    desktopMedia.addEventListener('change', handleViewportChange);
    window.addEventListener('pointerdown', handleUserUnlock, { passive: true });
    window.addEventListener('touchstart', handleUserUnlock, { passive: true });
    window.addEventListener('keydown', handleUserUnlock, { passive: true });

    return () => {
      for (const cleanup of cleanups) cleanup();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      desktopMedia.removeEventListener('change', handleViewportChange);
      window.removeEventListener('pointerdown', handleUserUnlock);
      window.removeEventListener('touchstart', handleUserUnlock);
      window.removeEventListener('keydown', handleUserUnlock);
    };
  }, [prefersReducedMotion]);

  const useFallbackAnimation = !prefersReducedMotion && (autoplayBlocked || !mainVideoReady);

  return (
    <section
      id="inicio"
      className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden border-b border-white/10 bg-transparent"
    >
      {/* Full-bleed atmospheric backdrop: poster fallback + live looping ambient video on desktop */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src="/assets/hero-poster.jpg"
          alt=""
          aria-hidden="true"
          className={`h-full w-full scale-105 object-cover object-center transition-opacity duration-700 ${
            useFallbackAnimation ? 'animate-hero-fallback opacity-45' : 'opacity-30'
          } ${ambientVideoReady && !autoplayBlocked ? 'lg:opacity-0' : 'lg:blur-sm'}`}
        />

        <video
          ref={attachAmbientVideoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/assets/hero-poster.jpg"
          aria-hidden="true"
          onPlaying={() => {
            setAmbientVideoReady(true);
            setAutoplayBlocked(false);
          }}
          className={`absolute inset-0 hidden h-full w-full scale-105 object-cover object-center blur-[2px] transition-opacity duration-700 lg:block ${
            ambientVideoReady && !autoplayBlocked ? 'opacity-45' : 'opacity-0'
          }`}
        >
          <source src="/assets/hero-studio.mp4" type="video/mp4" />
          <source
            src="/assets/aistudio/88ebb6e1-b808-4053-b77a-a794f7940ffa_1e44522b.mp4"
            type="video/mp4"
          />
        </video>

        {/* Measured cinema scrims keeping both video motion & WCAG AA contrast intact */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/85 via-[#060608]/35 to-[#060608]/30 lg:bg-gradient-to-r lg:from-[#060608]/92 lg:via-[#060608]/72 lg:to-[#060608]/35" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#D90429]/20 blur-[140px]"
        />
      </div>

      <div className="z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:relative lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
        {/* Left Column: Logo Entrance + Cinematic Letter Reveal + WhatsApp CTA */}
        <motion.div
          style={prefersReducedMotion ? undefined : { opacity: copyOpacity }}
          className="relative z-20 flex flex-col items-start lg:col-span-7"
        >
          {/* Animated Logo Entrance */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 flex items-center gap-4"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded-full border border-white/20 bg-black shadow-[0_0_40px_rgba(217,4,41,0.4)] sm:h-24 sm:w-24">
              <img
                src="/assets/aistudio/IMG_5663_72248483.png"
                alt="Logo oficial GARAGE CLEAN CAR Estética Automotiva"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col gap-1 text-xs font-medium tracking-wider text-zinc-300 uppercase sm:text-sm">
              <span className="text-zinc-100">Estética Automotiva</span>
              <span className="flex items-center gap-2 text-zinc-400">
                <span>{WHATSAPP_CONFIG.city}</span>
                <span aria-hidden="true">·</span>
                <span>{WHATSAPP_CONFIG.displayPhone}</span>
              </span>
            </div>
          </motion.div>

          {/* Cinematic Letter-by-Letter Title Reveal */}
          <h1
            aria-label="GARAGE CLEAN CAR"
            className="font-[family-name:var(--font-display)] text-[clamp(3.2rem,8vw,6.25rem)] leading-[0.9] font-extrabold tracking-tight uppercase"
          >
            <span className="block overflow-hidden">
              {TITLE_TOP.map((char, index) => (
                <motion.span
                  key={`top-${index}`}
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { y: '110%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.12 + index * 0.04,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="text-chrome inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </span>
            <span className="mt-1 block overflow-hidden">
              {TITLE_BOTTOM.map((char, index) => (
                <motion.span
                  key={`bot-${index}`}
                  aria-hidden="true"
                  initial={prefersReducedMotion ? false : { y: '110%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.34 + index * 0.035,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="text-crimson-metallic inline-block"
                >
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </span>
          </h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-xl text-base leading-relaxed text-zinc-200 sm:text-lg"
          >
            Lavagem técnica, detalhamento, higienização, enceramento e proteção
            para carros e motos em Sorocaba. Monte seu serviço no catálogo
            inteligente e agende direto pelo WhatsApp.
          </motion.p>

          {/* Primary + Secondary CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.78, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center"
          >
            <a
              href={directWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[#D90429] px-7 py-3.5 text-sm font-bold tracking-wide text-white uppercase shadow-[0_0_30px_rgba(217,4,41,0.42)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EF233C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>Agendar pelo WhatsApp</span>
            </a>

            <a
              href="#catalogo"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold tracking-wide text-zinc-100 uppercase backdrop-blur-sm transition-all duration-200 hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF233C]"
            >
              <span>Montar Pedido</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>

        {/* Single Responsive Video: Fullscreen background on mobile, crisp 9:16 cinema frame on desktop */}
        <div className="pointer-events-none absolute inset-0 z-10 flex justify-end overflow-hidden lg:pointer-events-auto lg:static lg:col-span-5 lg:overflow-visible">
          <motion.div
            style={prefersReducedMotion ? undefined : { y: mediaParallaxY }}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative h-full w-full overflow-hidden max-lg:!transform-none lg:aspect-[9/16] lg:h-[74vh] lg:max-h-[680px] lg:w-auto lg:rounded-2xl lg:border lg:border-white/15 lg:bg-[#0C0D11] lg:shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
          >
            <video
              ref={attachMainVideoRef}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster="/assets/hero-poster.jpg"
              aria-label="Vídeo real do estúdio Garage Clean Car em operação"
              onPlaying={() => {
                setMainVideoReady(true);
                setAutoplayBlocked(false);
              }}
              className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
                autoplayBlocked ? 'opacity-0' : 'opacity-70 lg:opacity-100'
              }`}
            >
              <source src="/assets/hero-studio.mp4" type="video/mp4" />
              <source
                src="/assets/aistudio/88ebb6e1-b808-4053-b77a-a794f7940ffa_1e44522b.mp4"
                type="video/mp4"
              />
            </video>

            {/* Fallback animated poster inside the cinema frame if autoplay is strictly blocked */}
            {autoplayBlocked && (
              <img
                src="/assets/hero-poster.jpg"
                alt="Estúdio Garage Clean Car em Sorocaba"
                className={`absolute inset-0 h-full w-full object-cover object-center opacity-70 lg:opacity-100 ${
                  prefersReducedMotion ? '' : 'animate-hero-fallback'
                }`}
              />
            )}

            {/* Mobile reading scrim over the fullscreen video */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/92 via-[#060608]/55 to-[#060608]/45 lg:hidden" />

            {/* Desktop specular chrome accents & caption */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 hidden rounded-2xl ring-1 ring-inset ring-white/15 lg:block"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-px bg-gradient-to-r from-transparent via-[#EF233C] to-transparent lg:block"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden bg-gradient-to-t from-black/85 via-black/30 to-transparent p-5 lg:block">
              <p className="font-[family-name:var(--font-display)] text-lg font-bold tracking-wider text-white uppercase">
                Acabamento em estúdio iluminado
              </p>
              <p className="text-xs text-zinc-300">
                Sorocaba, SP · Carros e Motos
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
