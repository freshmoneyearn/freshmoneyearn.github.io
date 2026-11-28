import React from 'react';
import { Mail, ArrowUp } from 'lucide-react';
import { CONTACT_EMAIL } from '../data/plans';

import { InfoModalType } from './Navbar';
import { FmeLogo } from './FmeLogo';
import { PopupFeatureType } from './FeaturePopupModal';
import { UserProfile } from '../types';

interface FooterProps {
  currentUser?: UserProfile | null;
  onOpenModal?: (type: InfoModalType) => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
  onOpenDashboard?: () => void;
  onOpenSponsorJoin?: () => void;
  onOpenPopupFeature?: (feature: PopupFeatureType) => void;
  onNavigateSection?: (selector?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentUser,
  onOpenModal,
  onOpenAuth,
  onOpenDashboard,
  onOpenSponsorJoin,
  onOpenPopupFeature,
  onNavigateSection,
}) => {
  const scrollToTop = () => {
    const mainEl = document.getElementById('fme-main-scroll');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSectionLink = (selector: string, popupFeature?: PopupFeatureType) => {
    if (popupFeature && onOpenPopupFeature) {
      onOpenPopupFeature(popupFeature);
      return;
    }
    if (onNavigateSection) {
      onNavigateSection(selector);
      return;
    }
    if (selector === '#home') {
      scrollToTop();
    } else {
      document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="shrink-0 relative z-30 w-full border-t-2 border-yellow-400/70 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md text-slate-800 dark:text-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] dark:shadow-[0_-4px_18px_rgba(0,0,0,0.45)] safe-area-bottom">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-1.5 sm:py-2 space-y-1">
        {/* Primary Locked Footer Navigation & Top Scroll Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="hidden lg:flex items-center shrink-0">
            <FmeLogo variant="horizontal" size="xs" surface="adaptive" />
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 sm:gap-x-4 gap-y-1 font-semibold flex-1 min-w-0">
            <button
              type="button"
              onClick={() => handleSectionLink('#home')}
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
            >
              होम
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#plans', 'plans')}
              className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
            >
              प्लान्स
            </button>
            {onOpenModal && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenModal('govt')}
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  ⚖️ Govt रूल्स
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('guide')}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  गाइड
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('about')}
                  className="hidden sm:inline hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  About
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('privacy')}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Privacy
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('declaration')}
                  className="hidden md:inline hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  डिक्लरेशन
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('disclaimer')}
                  className="hidden md:inline hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  अस्वीकरण
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => handleSectionLink('#faq', 'faq')}
              className="hidden sm:inline hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
            >
              FAQ
            </button>
            {currentUser ? (
              <>
                {onOpenDashboard && (
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    डैशबोर्ड
                  </button>
                )}
                {onOpenSponsorJoin && (
                  <button
                    type="button"
                    onClick={onOpenSponsorJoin}
                    className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    + मेंबर जोड़ें
                  </button>
                )}
              </>
            ) : (
              onOpenAuth && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  लॉगिन
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="पेज के ऊपर जाएं"
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors flex items-center gap-1 text-[10px] sm:text-xs font-bold cursor-pointer shrink-0"
          >
            <ArrowUp className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>ऊपर</span>
          </button>
        </div>

        {/* Bottom Micro Support & Copyright Strip */}
        <div className="pt-1 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[10px] sm:text-[11px] text-slate-700 dark:text-slate-300 font-medium">
          <div className="flex items-center gap-1.5 min-w-0">
            <Mail className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-slate-900 dark:text-slate-100 hover:underline truncate">
              {CONTACT_EMAIL}
            </a>
          </div>

          <p className="truncate font-semibold text-slate-800 dark:text-slate-200">
            © {new Date().getFullYear()} FRESH MONEY EARN (FME) · सर्वाधिकार सुरक्षित
          </p>
        </div>
      </div>
    </footer>
  );
};

