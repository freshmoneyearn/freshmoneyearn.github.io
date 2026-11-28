import React from 'react';
import {
  ArrowRight,
  Calculator,
  Zap,
  Sparkles,
  CheckCircle,
  LayoutDashboard,
  UserPlus,
  Send,
} from 'lucide-react';
import { CONTACT_EMAIL } from '../data/plans';
import { FmeLogo } from './FmeLogo';
import { UserProfile } from '../types';

interface HeroProps {
  currentUser?: UserProfile | null;
  onOpenJoin: (planId?: '100' | '500' | '1000') => void;
  onOpenDashboard?: () => void;
  onOpenSponsorJoin?: () => void;
  onOpenCalculator: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  currentUser,
  onOpenJoin,
  onOpenDashboard,
  onOpenSponsorJoin,
  onOpenCalculator,
}) => {
  const telegramUrl = 'https://t.me/freshmoneyearn';

  return (
    <section id="home" className="pt-5 sm:pt-9 pb-6 sm:pb-8 overflow-hidden">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Brand Luxury Logo Showcase */}
        <div className="flex justify-center mb-4">
          <FmeLogo variant="vertical" size="lg" withGlow={true} />
        </div>

        {/* Clean Welcome Tagline */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4 text-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black bg-emerald-100 text-emerald-950 dark:bg-emerald-950/80 dark:text-emerald-300 border-2 border-emerald-300 dark:border-emerald-700 shadow-xs">
            <Zap className="w-4 h-4 fill-emerald-600 dark:fill-emerald-400 text-emerald-600 dark:text-emerald-400" />
            FRESH MONEY EARN (FME) FAST INCOME SERVICE
          </span>
          <span className="text-xs sm:text-sm text-slate-900 dark:text-slate-100 font-bold bg-white/90 dark:bg-slate-900/90 px-2.5 py-1 rounded-full border border-slate-300 dark:border-slate-700">
            🇮🇳 डायरेक्ट + 3-Level इनकम प्लेटफॉर्म
          </span>
        </div>

        {/* Clean Welcome & Core Platform Info Card */}
        <div className="text-center max-w-4xl mx-auto space-y-3 px-4 py-5 sm:px-8 sm:py-6 rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-sky-200/80 dark:border-slate-700/80 shadow-md">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-snug sm:leading-[1.2] text-slate-950 dark:text-white break-words">
            <span>आ गया पैसा कमाने का </span>
            <span className="text-rainbow block sm:inline mt-1 sm:mt-0">
              भारत का सर्वश्रेष्ठ तरीका
            </span>
          </h1>

          <p className="text-base sm:text-xl font-black text-slate-900 dark:text-slate-100 break-words">
            अब हर भारतीय कमा सकता है{' '}
            <span className="text-rainbow-gold block sm:inline mt-1 sm:mt-0">कम समय में ज्यादा से ज्यादा पैसा</span>
          </p>

          <p className="text-xs sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed max-w-2xl mx-auto font-semibold break-words">
            <strong className="font-black text-slate-950 dark:text-white">FRESH MONEY EARN (FME)</strong> में मात्र{' '}
            <strong>₹100, ₹500 या ₹1000</strong> से सर्विस शुरू करें और डायरेक्ट (₹65 / ₹365 / ₹765) व{' '}
            <strong>3 LEVEL टीम इनकम</strong> से प्रतिदिन सीधे UPI खाते में कमाई पाएं!
          </p>

          <div className="pt-1">
            <div
              role="button"
              tabIndex={0}
              onClick={() => (currentUser ? onOpenSponsorJoin?.() : onOpenJoin('500'))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (currentUser) onOpenSponsorJoin?.();
                  else onOpenJoin('500');
                }
              }}
              className="inline-flex items-start sm:items-center gap-2.5 px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-50 to-emerald-100 dark:from-amber-950/90 dark:via-slate-900 dark:to-emerald-950/85 border-2 border-amber-500 dark:border-amber-400 text-slate-950 dark:text-amber-100 font-black text-xs sm:text-sm md:text-[15px] shadow-lg shadow-amber-500/20 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer max-w-full text-left ring-2 ring-yellow-300/60 dark:ring-amber-500/30"
            >
              <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400 fill-amber-400 shrink-0 mt-0.5 sm:mt-0 animate-pulse" />
              <span className="break-words leading-relaxed font-extrabold text-slate-950 dark:text-amber-50">
                🇮🇳 <strong className="text-rose-700 dark:text-yellow-300 underline decoration-amber-500/70 underline-offset-2">आज ही Join करें</strong> और हमारे मजबूत{' '}
                <strong className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 font-black inline-block">
                  सक्सेस सपोर्ट सिस्टम (Success Support System)
                </strong>{' '}
                के साथ कदम बढ़ाएं — सिर्फ 1 बार Joining Payment करें, टीम के साथ जुड़ें और अपनी <strong className="text-emerald-800 dark:text-emerald-300 font-black">दैनिक कमाई</strong> तुरंत शुरू करें! 🚀
              </span>
            </div>
          </div>
        </div>

        {/* Essential Action Buttons Only */}
        <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3.5 max-w-2xl mx-auto w-full">
          {currentUser ? (
            <>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="btn-tiranga w-full sm:w-auto px-6 py-3.5 rounded-2xl text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-md font-black"
              >
                <LayoutDashboard className="w-5 h-5 text-black" />
                <span className="text-black">मेरा डैशबोर्ड खोलें ({currentUser.userId})</span>
                <ArrowRight className="w-4 h-4 text-black" />
              </button>

              {onOpenSponsorJoin && (
                <button
                  type="button"
                  onClick={onOpenSponsorJoin}
                  className="w-full sm:w-auto px-5 py-3.5 rounded-2xl font-black text-sm text-white bg-emerald-600 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>+ अपने नीचे नया मेंबर जोड़ें</span>
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenJoin('500')}
                className="btn-tiranga w-full sm:w-auto px-6 sm:px-8 py-3.5 rounded-2xl text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-md"
              >
                <Zap className="w-5 h-5 text-black fill-black" />
                <span className="text-black font-black">शुरू करें (मात्र ₹100 से)</span>
                <ArrowRight className="w-5 h-5 text-black" />
              </button>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-3.5 rounded-2xl font-black text-sm text-white bg-[#0088cc] hover:bg-[#0077b5] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95 border border-sky-400/40"
              >
                <Send className="w-4 h-4 text-white" />
                <span>Telegram चैनल</span>
              </a>
            </>
          )}

          <button
            type="button"
            onClick={onOpenCalculator}
            className="w-full sm:w-auto px-5 py-3.5 rounded-2xl font-black text-sm text-slate-950 dark:text-slate-100 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border-2 border-amber-400/70 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calculator className="w-4 h-4 text-amber-500" />
            <span>कमाई कैलकुलेटर</span>
          </button>
        </div>

        {/* Clean Essential Trust Highlights */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold text-slate-900 dark:text-slate-200">
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            मोबाइल से आसान काम
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            तुरंत UPI / बैंक पेआउट
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            सहायता: {CONTACT_EMAIL}
          </span>
        </div>
      </div>
    </section>
  );
};
