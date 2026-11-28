import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Megaphone,
  Crown,
  ShieldCheck,
  Zap,
  ArrowRight,
  Pause,
  Play,
  Check,
  CreditCard,
  Award,
  UserPlus,
  LayoutGrid,
} from 'lucide-react';
import { PLANS, OFFICIAL_UPI_ID, OFFICIAL_UPI_NAME } from '../data/plans';
import { PlanType, SystemSettings, UserProfile } from '../types';
import { PopupFeatureType } from './FeaturePopupModal';

interface ImportantUpdatePlanSliderProps {
  currentUser: UserProfile | null;
  systemSettings?: SystemSettings | null;
  onSelectPlan: (planId: PlanType) => void;
  onOpenPopupFeature: (feature: PopupFeatureType) => void;
  onSponsorJoin?: (planId?: PlanType) => void;
}

export const ImportantUpdatePlanSlider: React.FC<ImportantUpdatePlanSliderProps> = ({
  currentUser,
  systemSettings,
  onSelectPlan,
  onOpenPopupFeature,
  onSponsorJoin,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const totalSlides = 4;

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const slidesMeta = [
    { id: 'plans', label: '💎 प्लान्स (₹100 - ₹1000)', badge: 'सर्विस प्लान्स स्लाइड' },
    { id: 'updates', label: '📢 जरूरी अपडेट & सूचना', badge: 'महत्वपूर्ण अपडेट्स' },
    { id: 'payouts', label: '⚡ डायरेक्ट & 3-लेवल आय', badge: 'कमीशन चार्ट' },
    { id: 'cards', label: '🪪 डिजिटल ID व सुरक्षा', badge: 'प्रीमियम पहचान' },
  ];

  const handleActionClick = (planId: PlanType) => {
    if (currentUser && onSponsorJoin) {
      onSponsorJoin(planId);
    } else {
      onSelectPlan(planId);
    }
  };

  return (
    <section id="plans" className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pb-10 sm:pb-14">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 dark:bg-slate-900/95 border border-amber-400/70 text-[11px] font-black uppercase text-amber-800 dark:text-amber-300 shadow-xs mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>महत्वपूर्ण अपडेट & प्लान्स स्लाइडर</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            जरूरी सूचनाएं व <span className="text-rainbow">₹100 · ₹500 · ₹1000 प्लान्स</span>
          </h2>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onOpenPopupFeature('calculator')}
            className="px-3 py-2 rounded-xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white hover:border-[#2874f0] shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#2874f0]" />
            <span>अतिरिक्त टूल्स</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAutoPlaying((p) => !p)}
            aria-label={isAutoPlaying ? 'स्लाइड रोकें' : 'स्लाइड चलाएं'}
            className="p-2 rounded-xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-xs cursor-pointer"
          >
            {isAutoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-600" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAutoPlaying(false);
              setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
            }}
            aria-label="पिछली स्लाइड"
            className="p-2 rounded-xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-xs cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAutoPlaying(false);
              setActiveSlide((prev) => (prev + 1) % totalSlides);
            }}
            aria-label="अगली स्लाइड"
            className="p-2 rounded-xl bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-xs cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Slider Tab Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2.5 mb-3 no-scrollbar">
        {slidesMeta.map((tab, idx) => {
          const selected = activeSlide === idx;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveSlide(idx);
                setIsAutoPlaying(false);
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs font-black whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                selected
                  ? 'bg-[#2874f0] text-white shadow-md ring-2 ring-blue-300/60'
                  : 'bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-[#2874f0]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Slider Body Container */}
      <div
        className="rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-2 border-amber-400/70 dark:border-amber-600/60 shadow-xl overflow-hidden"
        onMouseEnter={() => setIsAutoPlaying(false)}
      >
        {/* SLIDE 0: ₹100 / ₹500 / ₹1000 INTERACTIVE PLANS CAROUSEL */}
        {activeSlide === 0 && (
          <div className="p-4 sm:p-6 space-y-5 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">
                  अपनी पसंद का सर्विस प्लान चुनें (वन-टाइम एक्टिवेशन)
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  डायरेक्ट पेआउट (₹65 / ₹365 / ₹765) और 3-लेवल टीम इनकम दोनों शामिल हैं।
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPopupFeature('plans')}
                className="text-xs font-black text-[#2874f0] dark:text-sky-400 hover:underline cursor-pointer self-start sm:self-auto"
              >
                सभी प्लान तुलना पॉपअप में देखें →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-b from-amber-50/90 to-white dark:from-amber-950/30 dark:to-slate-900 border-2 border-amber-400 shadow-md'
                      : 'bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-300 text-slate-950">
                        {plan.badge}
                      </span>
                      <span className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white">
                        ₹{plan.price}
                      </span>
                    </div>

                    <div className="text-sm font-black text-slate-950 dark:text-white">{plan.name}</div>
                    <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-1">{plan.description}</p>

                    <div className="mt-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                      <div className="flex justify-between font-black text-emerald-700 dark:text-emerald-400">
                        <span>⚡ डायरेक्ट पेआउट:</span>
                        <span>₹{plan.directCommission}</span>
                      </div>
                      <div className="flex justify-between text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        <span>🌳 3-लेवल प्रति मेंबर:</span>
                        <span>
                          ₹{plan.payoutPerPerson.level1} / ₹{plan.payoutPerPerson.level2} / ₹{plan.payoutPerPerson.level3}
                        </span>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1 text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                      {plan.features.slice(0, 3).map((f, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleActionClick(plan.id)}
                    className={`mt-4 w-full py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                      plan.popular
                        ? 'btn-tiranga'
                        : plan.id === '100'
                        ? 'btn-tiranga-saffron'
                        : 'btn-tiranga-green'
                    }`}
                  >
                    {currentUser ? <UserPlus className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5" />}
                    <span>{currentUser ? `₹${plan.price} में नया मेंबर जोड़ें` : `₹${plan.price} से शुरू करें`}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SLIDE 1: IMPORTANT UPDATES & LIVE SYSTEM NOTICE */}
        {activeSlide === 1 && (
          <div className="p-5 sm:p-7 space-y-5 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-200 dark:border-amber-900/60">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-sm shrink-0">
                  <Megaphone className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white">
                    LIVE UPDATE
                  </span>
                  <h3 className="text-base sm:text-xl font-black text-slate-950 dark:text-white mt-0.5">
                    विशेष सूचना व आधिकारिक प्लेटफॉर्म अपडेट
                  </h3>
                </div>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>100% सुरक्षित व पारदर्शी</span>
              </div>
            </div>

            {systemSettings?.notice && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-sky-50 dark:from-blue-950/40 dark:to-slate-800 border-2 border-[#2874f0]/40 text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                📢 <strong>एडमिन ब्रॉडकास्ट:</strong> {systemSettings.notice}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-1.5">
                <div className="font-black text-slate-950 dark:text-amber-200">
                  💳 आधिकारिक UPI गेटवे विवरण
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-semibold">
                  एक्टिवेशन भुगतान केवल आधिकारिक UPI <strong className="font-mono text-emerald-700 dark:text-emerald-300">{OFFICIAL_UPI_ID}</strong> ({OFFICIAL_UPI_NAME}) पर ही करें और रसीद अपलोड करें।
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 space-y-1.5">
                <div className="font-black text-slate-950 dark:text-emerald-200">
                  🔐 स्पॉन्सर जॉइनिंग व पासवर्ड सुरक्षा
                </div>
                <p className="text-slate-800 dark:text-slate-200 font-semibold">
                  कोई भी लॉगिन सदस्य अपने नीचे नया मेंबर जोड़ सकता है। नए सदस्य के लॉगिन करते ही उन्हें अपना नया निजी पासवर्ड सेट करना अनिवार्य होगा।
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => onOpenPopupFeature('how-it-works')}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-black text-slate-900 dark:text-white cursor-pointer"
              >
                कैसे काम करता है? (पॉपअप)
              </button>
              <button
                type="button"
                onClick={() => handleActionClick('500')}
                className="px-5 py-2.5 rounded-xl bg-[#2874f0] hover:bg-blue-600 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <span>{currentUser ? 'अपने नीचे नया मेंबर जोड़ें' : 'अभी जॉइन करें (₹100 / ₹500 / ₹1000)'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* SLIDE 2: DIRECT PAYOUT & 3-LEVEL INCOME BREAKDOWN */}
        {activeSlide === 2 && (
          <div className="p-5 sm:p-7 space-y-5 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-xl font-black text-slate-950 dark:text-white">
                  ⚡ डायरेक्ट पेआउट + 🌳 3 LEVEL पैसिव टीम कमाई
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  चाहे डायरेक्ट रेफरल करें या 3-लेवल टीम बनाएं — हर जॉइनिंग पर तुरंत कमीशन!
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenPopupFeature('calculator')}
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-yellow-300 text-slate-950 font-black text-xs cursor-pointer self-start sm:self-auto shadow-xs"
              >
                🧮 कमाई कैलकुलेटर खोलें
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {PLANS.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-center justify-between font-black text-sm text-slate-950 dark:text-white">
                    <span>₹{p.price} प्लान</span>
                    <span className="text-emerald-700 dark:text-emerald-400">डायरेक्ट: ₹{p.directCommission}</span>
                  </div>
                  <div className="space-y-1 text-slate-800 dark:text-slate-200 font-bold">
                    <div className="flex justify-between">
                      <span>LEVEL-1 प्रति मेंबर:</span>
                      <span className="text-[#2874f0] dark:text-sky-400">₹{p.payoutPerPerson.level1}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>LEVEL-2 प्रति मेंबर:</span>
                      <span className="text-[#2874f0] dark:text-sky-400">₹{p.payoutPerPerson.level2}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>LEVEL-3 प्रति मेंबर:</span>
                      <span className="text-[#2874f0] dark:text-sky-400">₹{p.payoutPerPerson.level3}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenPopupFeature('top-earners')}
                className="px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-black text-xs cursor-pointer"
              >
                🏆 टॉप अर्नर्स लीडरबोर्ड देखें
              </button>
              <button
                type="button"
                onClick={() => handleActionClick('100')}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>मात्र ₹100 से शुरू करें</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* SLIDE 3: DIGITAL ID CARDS & PRIVACY */}
        {activeSlide === 3 && (
          <div className="p-5 sm:p-7 space-y-5 animate-in fade-in duration-300">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 flex items-center justify-center shadow-sm shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-xl font-black text-slate-950 dark:text-white">
                  पर्सनलाइज्ड डिजिटल ID कार्ड्स & प्रोफाइल फोटो स्टूडियो
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  नॉर्मल, प्लेटिनम और रॉयल क्राउन VIP डिजिटल ID कार्ड डाउनलोड व मोबाइल नंबर मास्किंग सुविधा
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="font-black text-emerald-700 dark:text-emerald-400 mb-1">🪪 ₹100 नॉर्मल कार्ड</div>
                <p className="text-slate-700 dark:text-slate-300">आधिकारिक FME वेरिफिकेशन चिप व QR कोड के साथ।</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-cyan-300 dark:border-cyan-700">
                <div className="font-black text-cyan-700 dark:text-cyan-300 mb-1">💠 ₹500 प्लेटिनम कार्ड</div>
                <p className="text-slate-700 dark:text-slate-300">प्रीमियम प्लेटिनम बॉर्डर व कस्टम फोटो एडजस्ट सपोर्ट।</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-400">
                <div className="font-black text-amber-800 dark:text-amber-300 mb-1">👑 ₹1000 रॉयल क्राउन VIP</div>
                <p className="text-slate-700 dark:text-slate-300">3D गोल्डन नेमप्लेट व एक्सक्लूसिव क्राउन बैज।</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenPopupFeature('community')}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Award className="w-3.5 h-3.5 text-orange-500" />
                <span>🌐 कम्युनिटी फ़ीड देखें</span>
              </button>
              <button
                type="button"
                onClick={() => handleActionClick('1000')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>रॉयल क्राउन VIP चुनें</span>
              </button>
            </div>
          </div>
        )}

        {/* Bottom Progress Dots */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400">
          <span>{slidesMeta[activeSlide].badge}</span>
          <div className="flex items-center gap-1.5">
            {slidesMeta.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setActiveSlide(idx);
                  setIsAutoPlaying(false);
                }}
                aria-label={`स्लाइड ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeSlide === idx
                    ? 'w-6 bg-[#2874f0]'
                    : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
