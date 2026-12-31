import { useEffect, useState, type SyntheticEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GalleryPhoto } from '../config/universeConfig';
import { SafeImage } from './SafeImage';

interface GallerySectionProps {
  title: string;
  subtitle: string;
  photos: GalleryPhoto[];
}

export function GallerySection({
  title,
  subtitle,
  photos,
}: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [landscapeMap, setLandscapeMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const offsetStep = isMobile ? Math.max(92, Math.min(132, viewportWidth * 0.3)) : isTablet ? 185 : 240;

  const safeActive = photos.length > 0 ? activeIndex % photos.length : 0;

  const handleImageLoad = (id: string, e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const isWide = img.naturalWidth / img.naturalHeight > 0.92;
      setLandscapeMap((prev) => (prev[id] === isWide ? prev : { ...prev, [id]: isWide }));
    }
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : (i + 1) % photos.length));
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, photos.length]);

  return (
    <section
      id="gallery"
      className="relative min-h-[100svh] w-full py-20 sm:py-28 px-4 sm:px-8 flex flex-col items-center justify-center overflow-x-clip"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-2xl mx-auto mb-10 px-4 py-3 rounded-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6,6,18,0.62) 0%, rgba(6,6,18,0) 78%)',
        }}
      >
        <p className="text-xs tracking-[0.26em] uppercase text-[#f6dca6] font-mono-tabular text-shadow-soft">
          My Favourite View
        </p>
        <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] leading-[1.1] font-normal text-[#fff9f6] mt-2 [text-wrap:balance] text-shadow-hero">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-3 text-sm sm:text-base text-[#f0e4eb] leading-relaxed text-shadow-soft">
            {subtitle}
          </p>
        )}
      </motion.div>

      {/* 3D Floating Perspective Photo Stage — pure photos, no text */}
      <div className="perspective-1200 relative w-full max-w-[1160px] h-[340px] sm:h-[430px] lg:h-[460px] flex items-center justify-center">
        {photos.map((photo, idx) => {
          const total = photos.length;
          let offset = idx - safeActive;
          if (offset > total / 2) offset -= total;
          if (offset < -total / 2) offset += total;
          const abs = Math.abs(offset);
          if (isMobile ? abs > 1 : abs > 2) return null;

          const translateX = offset * offsetStep;
          const translateZ = -abs * (isMobile ? 110 : 150);
          const rotateY = -offset * (isMobile ? 18 : 22);
          const scale = abs === 0 ? 1 : abs === 1 ? (isMobile ? 0.78 : 0.82) : 0.66;
          const opacity = abs === 0 ? 1 : abs === 1 ? (isMobile ? 0.68 : 0.86) : 0.56;
          const isWide = landscapeMap[photo.id] ?? idx < 3;

          return (
            <motion.button
              key={photo.id}
              type="button"
              aria-label={`Open photo ${idx + 1}`}
              onClick={() => (abs === 0 ? setLightboxIndex(idx) : setActiveIndex(idx))}
              animate={{
                x: translateX,
                z: translateZ,
                rotateY,
                scale,
                opacity,
              }}
              transition={{ type: 'spring', stiffness: 210, damping: 28 }}
              whileHover={{ scale: scale * 1.04 }}
              style={{ zIndex: 10 - abs }}
              className={`group absolute w-[228px] min-[400px]:w-[258px] sm:w-[296px] lg:w-[320px] glass-panel rounded-2xl overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6dca6] ${
                abs === 0 ? 'border-[#f6dca6]/55' : ''
              }`}
            >
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#05050d]">
                <img
                  src={photo.image}
                  alt={photo.title || `Favourite photo ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  onLoad={(e) => handleImageLoad(photo.id, e)}
                  className={`w-full h-full transition-transform duration-700 group-hover:scale-105 ${
                    isWide ? 'object-contain bg-[#05050d]' : 'object-cover object-[50%_20%]'
                  }`}
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* High-contrast Gallery Navigation Controls */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setActiveIndex((i) => (i - 1 + photos.length) % photos.length)}
          aria-label="Previous photo"
          className="glass-btn-secondary w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <span className="glass-panel-subtle rounded-full font-mono-tabular text-xs text-[#fff4ee] px-4 py-2">
          {String(safeActive + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
        </span>

        <button
          type="button"
          onClick={() => setActiveIndex((i) => (i + 1) % photos.length)}
          aria-label="Next photo"
          className="glass-btn-secondary w-11 h-11 rounded-full inline-flex items-center justify-center cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Full-Screen Lightbox — pure photo, no caption text */}
      <AnimatePresence>
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-ui-modal="true"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-8 bg-[#03030c]/95"
            onClick={() => setLightboxIndex(null)}
          >
            <div
              className="relative max-w-5xl w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="glass-btn-secondary absolute top-3 right-3 sm:-top-12 sm:right-0 z-10 w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative w-full max-h-[76dvh] sm:max-h-[80vh] rounded-2xl overflow-hidden border border-[#f0b6ad]/35 bg-[#060612]">
                <SafeImage
                  src={photos[lightboxIndex].image}
                  alt={photos[lightboxIndex].title || `Favourite photo ${lightboxIndex + 1}`}
                  fallbackTitle=""
                  className="w-full max-h-[76dvh] sm:max-h-[80vh] object-contain bg-[#060612]"
                />
              </div>

              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)}
                  aria-label="Previous image"
                  className="glass-btn-secondary w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
                  aria-label="Next image"
                  className="glass-btn-secondary w-10 h-10 rounded-full inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
