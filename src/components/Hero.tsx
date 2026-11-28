import { ArrowRight, Send, Calculator, ShieldCheck, Zap, Sparkles, CheckCircle } from 'lucide-react';
import { CONTACT_EMAIL } from '../data/plans';
import { FmeLogo } from './FmeLogo';

interface HeroProps {
  onOpenJoin: (planId?: '100' | '500' | '1000') => void;
  onOpenCalculator: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenJoin, onOpenCalculator }) => {
  const telegramUrl = 'https://t.me/freshmoneyearn';

  return (
    <section id="home" className="pt-6 sm:pt-12 pb-10 sm:pb-16 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Brand Luxury Logo Showcase */}
        <div className="flex justify-center mb-6">
          <FmeLogo variant="vertical" size="lg" withGlow={true} />
        </div>

        {/* Top Tagline */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black bg-emerald-100 text-emerald-950 dark:bg-emerald-950/80 dark:text-emerald-300 border-2 border-emerald-300 dark:border-emerald-700 shadow-xs">
            <Zap className="w-4 h-4 fill-emerald-600 dark:fill-emerald-400 text-emerald-600 dark:text-emerald-400" />
            FRESH MONEY EARN (FME) FAST INCOME SERVICE
          </span>
          <span className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-bold bg-white/80 dark:bg-slate-900/80 px-2.5 py-1 rounded-full border border-slate-300 dark:border-slate-700">
            🇮🇳 3-Level इनकम मॉडल
          </span>
        </div>

        {/* Main Headings */}
        <div className="text-center max-w-4xl mx-auto space-y-3 sm:space-y-4 px-1">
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

          <p className="text-xs sm:text-base text-slate-900 dark:text-slate-200 leading-relaxed max-w-2xl mx-auto pt-1 font-medium break-words">
            जी हां, <strong className="font-black text-slate-950 dark:text-white">FRESH MONEY EARN (FME) FAST INCOME SERVICE</strong> लाया है पैसा कमाने का बिल्कुल नया और अनोखा तरीका। <strong className="font-black text-slate-950 dark:text-white">3 LEVEL तक</strong> प्रतिदिन अनलिमिटेड डायरेक्ट सेलिंग पैसिव इनकम पाएं!
          </p>

          {/* User Slogan Highlight */}
          <div className="pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-400 text-slate-950 dark:text-amber-200 font-black text-xs sm:text-sm shadow-md max-w-full text-left">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 animate-spin" />
              <span className="break-words">🇮🇳 JOINING CHARGE PAYMENT करके JOIN कीजिए और दूसरों को JOIN कराकर अपनी दैनिक कमाई शुरू करें।</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3.5 max-w-xl mx-auto w-full">
          <button
            type="button"
            onClick={() => onOpenJoin('500')}
            className="btn-tiranga w-full sm:w-auto px-5 sm:px-8 py-3.5 sm:py-4 rounded-2xl text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-md"
          >
            <Zap className="w-5 h-5 text-black fill-black" />
            <span className="text-black font-black">शुरू करें (मात्र ₹100 से)</span>
            <ArrowRight className="w-5 h-5 text-black" />
          </button>

          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl font-black text-base text-white bg-[#0088cc] hover:bg-[#0077b5] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95 border border-sky-400/40"
          >
            <Send className="w-5 h-5 text-white" />
            <span>Telegram चैनल जॉइन करें</span>
          </a>

          <button
            type="button"
            onClick={onOpenCalculator}
            className="w-full sm:w-auto px-5 py-3.5 rounded-2xl font-black text-sm text-slate-950 dark:text-slate-100 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border-2 border-amber-400/70 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calculator className="w-4 h-4 text-amber-500" />
            <span>कमाई कैलकुलेटर</span>
          </button>
        </div>

        {/* Fast Value Highlights Grid */}
        <div className="mt-12 sm:mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 text-center shadow-md">
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
              ₹100
            </div>
            <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 mt-1">
              न्यूनतम शुरुआत
            </div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-300 mt-0.5">
              L1: ₹30 | L2: ₹10 | L3: ₹5
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-400 dark:border-emerald-600 text-center shadow-md">
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
              ₹500
            </div>
            <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 mt-1">
              सुपर सिल्वर (लोकप्रिय)
            </div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-300 mt-0.5">
              L1: ₹150 | L2: ₹75 | L3: ₹25
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-400 dark:border-amber-600 text-center shadow-md">
            <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400">
              ₹1000
            </div>
            <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 mt-1">
              गोल्ड प्रीमियर VIP
            </div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-300 mt-0.5">
              L1: ₹400 | L2: ₹150 | L3: ₹50
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-400 dark:border-blue-600 text-center shadow-md">
            <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">
              3 LEVEL
            </div>
            <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 mt-1">
              डायरेक्ट + पैसिव इनकम
            </div>
            <div className="text-xs font-bold text-slate-800 dark:text-slate-300 mt-0.5">
              तुरंत UPI/बैंक ट्रांसफर
            </div>
          </div>
        </div>

        {/* Quick bullets */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-200">
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            कोई मुश्किल फॉर्म नहीं
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            मोबाइल से ही पूरा काम
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            ईमेल: {CONTACT_EMAIL}
          </span>
        </div>
      </div>
    </section>
  );
};
