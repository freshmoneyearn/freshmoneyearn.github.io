import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Sparkles, ExternalLink } from 'lucide-react';
import { HomePopupSliderConfig, HomeSliderPhoto } from '../types';

interface HomePopupSliderModalProps {
  isOpen: boolean;
  onClose: () => void;
  config?: HomePopupSliderConfig;
  onSelectPlan?: (planId: '100' | '500' | '1000') => void;
}

export const HomePopupSliderModal: React.FC<HomePopupSliderModalProps> = ({
  isOpen,
  onClose,
  config,
  onSelectPlan,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<any>(null);

  // Filter only active photos that have a valid URL
  const activePhotos: HomeSliderPhoto[] = (config?.photos || []).filter(
    (p) => p.active && p.url && p.url.trim().length > 0
  );

  // If slider is disabled or admin has not uploaded any active photo, DO NOT SHOW POPUP AT ALL
  const shouldRender = isOpen && config?.enabled !== false && activePhotos.length > 0;

  // Auto-play interval
  useEffect(() => {
    if (!shouldRender || activePhotos.length <= 1 || isHovered) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalMs = (config?.intervalSeconds || 3.5) * 1000;
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activePhotos.length);
    }, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [shouldRender, activePhotos.length, isHovered, config?.intervalSeconds]);

  // Reset closing state when opened
  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setCurrentIndex(0);
    }
  }, [isOpen]);

  const handleSmoothClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 240);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? activePhotos.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % activePhotos.length);
  };

  const handleSlideClick = (photo: HomeSliderPhoto) => {
    if (!photo.linkUrl) return;
    if (photo.linkUrl.startsWith('#plans')) {
      handleSmoothClose();
      if (onSelectPlan) onSelectPlan('500');
      const el = document.getElementById('plans');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (photo.linkUrl.startsWith('http')) {
      window.open(photo.linkUrl, '_blank');
    } else {
      const el = document.querySelector(photo.linkUrl);
      if (el) {
        handleSmoothClose();
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  if (!shouldRender) return null;

  const currentPhoto = activePhotos[currentIndex] || activePhotos[0];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md transition-opacity duration-200 ${
        isClosing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onClick={handleSmoothClose}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Dynamic Sized Popup Modal with Zoom In / Zoom Out Animation */}
      <div
        className={`relative inline-block max-w-[94vw] sm:max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 border-2 border-amber-400 rounded-3xl shadow-2xl overflow-hidden transition-transform duration-200 ${
          isClosing ? 'animate-zoom-out' : 'animate-zoom-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar / Close Button */}
        <div className="absolute top-2.5 right-2.5 z-30 flex items-center gap-2">
          {activePhotos.length > 1 && (
            <div className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-black border border-white/20 shadow-md">
              {currentIndex + 1} / {activePhotos.length}
            </div>
          )}

          <button
            type="button"
            onClick={handleSmoothClose}
            aria-label="पॉपअप बंद करें"
            className="w-8 h-8 rounded-full bg-slate-950/80 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-transform active:scale-90 border border-white/30 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Image Container - Sizes precisely to the uploaded photo */}
        <div
          className={`relative max-h-[75vh] overflow-hidden flex items-center justify-center bg-black/5 dark:bg-black/30 ${
            currentPhoto.linkUrl ? 'cursor-pointer' : ''
          }`}
          onClick={() => handleSlideClick(currentPhoto)}
        >
          <img
            key={currentPhoto.id || currentIndex}
            src={currentPhoto.url}
            alt={currentPhoto.title || `FME स्पेशल ऑफर ${currentIndex + 1}`}
            className="max-h-[75vh] w-auto max-w-full object-contain mx-auto block transition-all duration-300 transform select-none"
            loading="eager"
          />

          {/* Left Arrow */}
          {activePhotos.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="पिछला फोटो"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center shadow-lg transition-all active:scale-90 border border-white/30 cursor-pointer z-20"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          {/* Right Arrow */}
          {activePhotos.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="अगला फोटो"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-950 text-white flex items-center justify-center shadow-lg transition-all active:scale-90 border border-white/30 cursor-pointer z-20"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {/* Bottom Title / Action Pill if configured */}
          {currentPhoto.title && (
            <div className="absolute bottom-3 inset-x-3 z-20 p-2.5 rounded-2xl bg-slate-950/80 backdrop-blur-md text-white text-center border border-white/20 shadow-lg flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-black truncate flex-1 text-left">
                {currentPhoto.title}
              </span>
              {currentPhoto.linkUrl && (
                <span className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-[11px] flex items-center gap-1 shrink-0">
                  <span>देखें</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Indicator Dots & Thumbnails for up to 7 photos */}
        {activePhotos.length > 1 && (
          <div className="p-2 sm:p-2.5 bg-slate-100 dark:bg-slate-950/90 border-t border-slate-200 dark:border-slate-800 flex items-center justify-center gap-1.5 flex-wrap">
            {activePhotos.map((photo, idx) => (
              <button
                key={photo.id || idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`फोटो ${idx + 1}`}
                className={`transition-all cursor-pointer rounded-full ${
                  currentIndex === idx
                    ? 'w-6 h-2 bg-[#2874f0] shadow-sm'
                    : 'w-2 h-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
