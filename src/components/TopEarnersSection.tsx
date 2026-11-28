import React, { useState } from 'react';
import {
  Trophy,
  Medal,
  TrendingUp,
  Sparkles,
  Users,
  CheckCircle2,
  Zap,
  Flame,
  ArrowRight,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { fmeOfficialLogoImage } from './FmeLogo';

interface TopEarner {
  rank: number;
  name: string;
  userId: string;
  planName: string;
  planAmount: number;
  totalEarnings: number;
  referrals: number;
  state: string;
  avatarBg: string;
  badge: string;
  joinedDaysAgo: number;
}

const ALL_TIME_TOP_EARNERS: TopEarner[] = [
  {
    rank: 1,
    name: 'राहुल शर्मा',
    userId: 'FME5000RS01',
    planName: 'डायमंड वेल्थ',
    planAmount: 5000,
    totalEarnings: 68450,
    referrals: 154,
    state: 'लखनऊ, उत्तर प्रदेश',
    avatarBg: 'from-amber-400 to-yellow-600',
    badge: '👑 क्राउन लीडर',
    joinedDaysAgo: 42,
  },
  {
    rank: 2,
    name: 'अमित कुमार वर्मा',
    userId: 'FME3000AV02',
    planName: 'प्लैटिनम किंग',
    planAmount: 3000,
    totalEarnings: 47800,
    referrals: 112,
    state: 'पटना, बिहार',
    avatarBg: 'from-slate-300 to-slate-500',
    badge: '🥈 प्लैटिनम चैंपियन',
    joinedDaysAgo: 35,
  },
  {
    rank: 3,
    name: 'पूजा सिंह',
    userId: 'FME2000PS01',
    planName: 'गोल्ड सुप्रीम',
    planAmount: 2000,
    totalEarnings: 33600,
    referrals: 87,
    state: 'जयपुर, राजस्थान',
    avatarBg: 'from-amber-600 to-amber-800',
    badge: '🥉 गोल्ड मास्टर',
    joinedDaysAgo: 28,
  },
  {
    rank: 4,
    name: 'विकास पटेल',
    userId: 'FME1000VP03',
    planName: 'सिल्वर प्रो',
    planAmount: 1000,
    totalEarnings: 24200,
    referrals: 63,
    state: 'अहमदाबाद, गुजरात',
    avatarBg: 'from-emerald-400 to-teal-600',
    badge: '⭐ स्टार अर्नर',
    joinedDaysAgo: 21,
  },
  {
    rank: 5,
    name: 'नेहा गुप्ता',
    userId: 'FME1000NG02',
    planName: 'सिल्वर प्रो',
    planAmount: 1000,
    totalEarnings: 19850,
    referrals: 51,
    state: 'भोपाल, मध्य प्रदेश',
    avatarBg: 'from-purple-400 to-indigo-600',
    badge: '⭐ स्टार अर्नर',
    joinedDaysAgo: 19,
  },
  {
    rank: 6,
    name: 'राजवीर सिंह यादव',
    userId: 'FME500RY04',
    planName: 'ब्रॉन्ज प्लस',
    planAmount: 500,
    totalEarnings: 15400,
    referrals: 44,
    state: 'वाराणसी, उत्तर प्रदेश',
    avatarBg: 'from-blue-400 to-blue-600',
    badge: '🔥 राइजिंग स्टार',
    joinedDaysAgo: 16,
  },
  {
    rank: 7,
    name: 'सुरेश कुमार नायक',
    userId: 'FME500SN01',
    planName: 'ब्रॉन्ज प्लस',
    planAmount: 500,
    totalEarnings: 12900,
    referrals: 38,
    state: 'रांची, झारखंड',
    avatarBg: 'from-cyan-400 to-sky-600',
    badge: '🔥 राइजिंग स्टार',
    joinedDaysAgo: 14,
  },
  {
    rank: 8,
    name: 'प्रिया मुखर्जी',
    userId: 'FME300PM05',
    planName: 'स्टार्टर बूस्ट',
    planAmount: 300,
    totalEarnings: 9750,
    referrals: 31,
    state: 'कोलकाता, पश्चिम बंगाल',
    avatarBg: 'from-rose-400 to-pink-600',
    badge: '⚡ सुपर एक्टिव',
    joinedDaysAgo: 11,
  },
  {
    rank: 9,
    name: 'मोहम्मद इरफ़ान',
    userId: 'FME100MI09',
    planName: 'बेसिक एंट्री',
    planAmount: 100,
    totalEarnings: 7420,
    referrals: 26,
    state: 'हैदराबाद, तेलंगाना',
    avatarBg: 'from-orange-400 to-amber-600',
    badge: '⚡ सुपर एक्टिव',
    joinedDaysAgo: 9,
  },
  {
    rank: 10,
    name: 'मनिंदर संधू',
    userId: 'FME2000MS02',
    planName: 'गोल्ड सुप्रीम',
    planAmount: 2000,
    totalEarnings: 6850,
    referrals: 22,
    state: 'लुधियाना, पंजाब',
    avatarBg: 'from-lime-400 to-emerald-600',
    badge: '🎯 कंसिस्टेंट',
    joinedDaysAgo: 7,
  },
];

const RECENT_PAYOUT_TICKER = [
  '⚡ जस्ट नाउ: राहुल शर्मा (FME5000RS01) को ₹4,800 इंस्टेंट बैंक क्रेडिट!',
  '💰 3 मिनट पहले: अमित वर्मा (FME3000AV02) ने ₹2,500 डायरेक्ट UPI से विथड्रॉ किया',
  '🚀 7 मिनट पहले: पूजा सिंह (FME2000PS01) के लेवल 1 से 6 नए मेंबर्स जुड़े',
  '🇮🇳 11 मिनट पहले: नेहा गुप्ता (FME1000NG02) को ₹1,200 3-लेवल कमीशन प्राप्त हुआ',
  '✨ 15 मिनट पहले: विकास पटेल (FME1000VP03) ने ₹1,850 तुरंत निकाला',
];

interface TopEarnersSectionProps {
  onOpenJoinModal?: () => void;
}

export const TopEarnersSection: React.FC<TopEarnersSectionProps> = ({ onOpenJoinModal }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'month' | 'week'>('all');

  const top3 = ALL_TIME_TOP_EARNERS.slice(0, 3);
  const remainingEarners = ALL_TIME_TOP_EARNERS.slice(3);

  return (
    <section id="top-earners" className="py-16 sm:py-20 relative overflow-hidden">
      {/* Background Indian Sky & Rainbow Halo effect */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-sky-400/20 via-amber-300/15 to-transparent blur-3xl opacity-70" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-0 w-80 h-80 bg-orange-400/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-500/15 via-white/20 to-emerald-500/15 border border-amber-400/50 shadow-sm mb-4">
            <Trophy className="w-4 h-4 text-amber-500 animate-bounce" />
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 dark:text-amber-300">
              🇮🇳 भारत के सर्वोच्च FME चैंपियंस • Hall of Fame
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
            <span className="text-slate-900 dark:text-white">हमारे </span>
            <span className="text-rainbow">Top Earners</span>
            <span className="text-slate-900 dark:text-white"> & लीडरबोर्ड</span>
          </h2>

          <p className="text-base sm:text-lg text-slate-700 dark:text-sky-100 font-medium leading-relaxed">
            देखें FME परिवार के वो सफल सदस्य जिन्होंने अपनी टीम बनाकर लाखों का नेटवर्क खड़ा किया और
            प्रतिदिन शानदार डायरेक्ट सेलिंग रेफरल इनकम अर्जित कर रहे हैं।
          </p>

          {/* Timeframe Filter Tabs */}
          <div className="inline-flex p-1 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 backdrop-blur-md mt-6 border border-slate-300/60 dark:border-slate-700">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                activeTab === 'all'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              👑 ऑल टाइम (All Time)
            </button>
            <button
              onClick={() => setActiveTab('month')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                activeTab === 'month'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              📅 इस महीने (This Month)
            </button>
            <button
              onClick={() => setActiveTab('week')}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                activeTab === 'week'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              ⚡ इस सप्ताह (This Week)
            </button>
          </div>
        </div>

        {/* Live Payout Ticker */}
        <div className="mb-12 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500/10 via-amber-400/10 to-emerald-500/10 border border-amber-400/40 backdrop-blur-md p-3.5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 text-white font-black text-xs shrink-0 shadow-sm animate-pulse">
              <Flame className="w-3.5 h-3.5" />
              <span>LIVE PAYOUTS</span>
            </div>
            <div className="overflow-hidden relative w-full">
              <div className="animate-marquee-slow whitespace-nowrap flex gap-8 text-xs sm:text-sm font-bold text-slate-800 dark:text-amber-200">
                {RECENT_PAYOUT_TICKER.map((item, idx) => (
                  <span key={idx} className="flex items-center gap-2">
                    <span>{item}</span>
                    <span className="text-amber-400 font-normal">•</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Top 3 Podium View */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-end mb-14">
          {/* 2nd Place (Silver) */}
          <div className="order-2 md:order-1 relative rounded-3xl p-6 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-2 border-slate-300 dark:border-slate-700 shadow-xl transition-all hover:-translate-y-2">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-slate-400 via-slate-200 to-slate-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md flex items-center gap-1 border border-white">
              <Medal className="w-4 h-4 text-slate-800" />
              <span>रैंक #2 • सिल्वर</span>
            </div>

            <div className="text-center pt-3">
              <div className="relative inline-block mb-3">
                <div className="w-20 h-20 rounded-full mx-auto p-1 bg-gradient-to-br from-slate-300 via-white to-slate-400 shadow-lg">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white text-xl font-black">
                    {top3[1].name.charAt(0)}
                  </div>
                </div>
                <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-slate-400 text-slate-950 font-black text-xs flex items-center justify-center border-2 border-white shadow">
                  2
                </span>
              </div>

              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-0.5">
                {top3[1].name}
              </h3>
              <p className="text-xs font-mono font-bold text-sky-600 dark:text-sky-300 mb-2">
                {top3[1].userId}
              </p>
              <div className="inline-block px-3 py-1 rounded-full text-xs font-black bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 mb-4 border border-slate-300 dark:border-slate-700">
                📍 {top3[1].state}
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border-2 border-slate-300 dark:border-slate-700 space-y-2.5 text-left shadow-sm">
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <span className="text-slate-800 dark:text-slate-200 font-bold">कुल डायरेक्ट रेफरल:</span>
                  <span className="font-black text-slate-950 dark:text-white flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-sky-600" />
                    {top3[1].referrals} सदस्य
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <span className="text-slate-800 dark:text-slate-200 font-bold">सक्रिय प्लान:</span>
                  <span className="font-black text-sky-700 dark:text-sky-300">
                    ₹{top3[1].planAmount} ({top3[1].planName})
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200">
                    कुल इनकम:
                  </span>
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                    ₹{top3[1].totalEarnings.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 1st Place (🥇 GOLD CHAMPION - Highlighted) */}
          <div className="order-1 md:order-2 relative rounded-3xl p-7 bg-white dark:bg-slate-900 backdrop-blur-2xl border-3 border-amber-400 shadow-2xl transition-all hover:-translate-y-3 ring-4 ring-amber-400/30 scale-105 z-10">
            {/* Crown Ribbon */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg flex items-center gap-1.5 border-2 border-white animate-pulse">
              <Trophy className="w-4 h-4 text-amber-950 fill-amber-950" />
              <span>🥇 रैंक #1 • महा-चैंपियन</span>
            </div>

            <div className="text-center pt-4">
              <div className="relative inline-block mb-3">
                <div className="w-24 h-24 rounded-full mx-auto p-1.5 bg-gradient-to-tr from-amber-400 via-yellow-200 to-amber-500 shadow-xl ring-2 ring-amber-400">
                  <div className="w-full h-full rounded-full bg-amber-950 flex items-center justify-center text-amber-200 text-2xl font-black">
                    {top3[0].name.charAt(0)}
                  </div>
                </div>
                <span className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-black text-sm flex items-center justify-center border-2 border-white shadow-lg">
                  👑
                </span>
              </div>

              <h3 className="text-2xl font-black text-slate-950 dark:text-white mb-0.5">
                {top3[0].name}
              </h3>
              <p className="text-sm font-mono font-black text-amber-700 dark:text-yellow-400 mb-2">
                {top3[0].userId}
              </p>
              <div className="inline-flex items-center gap-1 px-3.5 py-1 rounded-full text-xs font-black bg-amber-100 dark:bg-amber-400/20 text-amber-950 dark:text-amber-200 border border-amber-400/60 mb-5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>📍 {top3[0].state}</span>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border-2 border-amber-400 dark:border-amber-500/40 space-y-2.5 text-left shadow-sm">
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <span className="text-slate-900 dark:text-slate-100 font-bold">कुल डायरेक्ट रेफरल:</span>
                  <span className="font-black text-slate-950 dark:text-white flex items-center gap-1">
                    <Users className="w-4 h-4 text-amber-600" />
                    {top3[0].referrals} सदस्य (100% एक्टिव)
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <span className="text-slate-900 dark:text-slate-100 font-bold">सक्रिय प्लान:</span>
                  <span className="font-black text-amber-800 dark:text-amber-300">
                    ₹{top3[0].planAmount} ({top3[0].planName})
                  </span>
                </div>
                <div className="pt-2.5 border-t border-amber-300 dark:border-amber-700/60 flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100">
                    कुल इनकम:
                  </span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    ₹{top3[0].totalEarnings.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3rd Place (🥉 Bronze) */}
          <div className="order-3 relative rounded-3xl p-6 bg-white dark:bg-slate-900 backdrop-blur-xl border-2 border-amber-700/50 dark:border-amber-800/60 shadow-xl transition-all hover:-translate-y-2">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 text-white font-black text-xs uppercase tracking-wider shadow-md flex items-center gap-1 border border-white">
              <Award className="w-4 h-4 text-amber-200" />
              <span>रैंक #3 • ब्रॉन्ज</span>
            </div>

            <div className="text-center pt-3">
              <div className="relative inline-block mb-3">
                <div className="w-20 h-20 rounded-full mx-auto p-1 bg-gradient-to-br from-amber-600 via-amber-300 to-amber-700 shadow-lg">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white text-xl font-black">
                    {top3[2].name.charAt(0)}
                  </div>
                </div>
                <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-amber-700 text-white font-black text-xs flex items-center justify-center border-2 border-white shadow">
                  3
                </span>
              </div>

              <h3 className="text-xl font-black text-slate-950 dark:text-white mb-0.5">
                {top3[2].name}
              </h3>
              <p className="text-xs font-mono font-black text-sky-700 dark:text-sky-300 mb-2">
                {top3[2].userId}
              </p>
              <div className="inline-block px-3 py-1 rounded-full text-xs font-black bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 mb-4 border border-slate-300 dark:border-slate-700">
                📍 {top3[2].state}
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border-2 border-slate-300 dark:border-slate-700 space-y-2.5 text-left shadow-sm">
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <span className="text-slate-800 dark:text-slate-200 font-bold">कुल डायरेक्ट रेफरल:</span>
                  <span className="font-black text-slate-950 dark:text-white flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-amber-700" />
                    {top3[2].referrals} सदस्य
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs sm:text-sm">
                  <span className="text-slate-800 dark:text-slate-200 font-bold">सक्रिय प्लान:</span>
                  <span className="font-black text-amber-800 dark:text-amber-300">
                    ₹{top3[2].planAmount} ({top3[2].planName})
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200">
                    कुल इनकम:
                  </span>
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                    ₹{top3[2].totalEarnings.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ranks 4 to 10 Leaderboard Table */}
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden mb-12">
          <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                <span>टॉप 10 लीडरबोर्ड रैंकिंग (Ranks 4 - 10)</span>
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                प्रतिदिन अपडेट होने वाली निष्पक्ष एवं स्वचालित रैंकिंग
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
              <span>100% बैंक/UPI वेरिफाइड पेआउट्स</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-slate-100 text-xs uppercase font-black tracking-wider border-b-2 border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">रैंक</th>
                  <th className="py-3.5 px-4">मेंबर विवरण</th>
                  <th className="py-3.5 px-4">प्लान</th>
                  <th className="py-3.5 px-4 text-center">रेफरल्स</th>
                  <th className="py-3.5 px-4 text-right">कुल कमाई (Total Earned)</th>
                  <th className="py-3.5 px-4 text-center">स्टेटस</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-semibold">
                {remainingEarners.map((earner) => (
                  <tr
                    key={earner.userId}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <td className="py-4 px-4 sm:px-6 font-black text-slate-950 dark:text-slate-100">
                      <span className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 inline-flex items-center justify-center text-xs font-black border border-slate-300 dark:border-slate-700">
                        #{earner.rank}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full bg-gradient-to-tr ${earner.avatarBg} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm`}
                        >
                          {earner.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                            <span>{earner.name}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-400/25 text-amber-900 dark:text-amber-200 font-black border border-amber-400/40">
                              {earner.badge}
                            </span>
                          </div>
                          <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                            {earner.userId} • {earner.state}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-black bg-sky-100 dark:bg-sky-900/60 text-sky-900 dark:text-sky-200 border border-sky-300 dark:border-sky-700">
                        ₹{earner.planAmount} {earner.planName}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center font-black text-slate-950 dark:text-white">
                      {earner.referrals}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span className="text-base font-black text-emerald-700 dark:text-emerald-400">
                        ₹{earner.totalEarnings.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-500/40">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        क्रेडिटेड
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Motivational Indian Flag CTA Card */}
        <div className="relative rounded-3xl p-8 sm:p-10 overflow-hidden bg-gradient-to-r from-orange-600 via-amber-500 to-emerald-600 text-white shadow-2xl">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-xs" />
          <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="max-w-2xl text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider mb-3">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>आपका समय आ गया है • सफलता आपके कदम चूमेगी</span>
              </div>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight mb-2">
                आप भी बन सकते हैं FME के अगले महा-अर्नर! 🇮🇳
              </h3>
              <p className="text-sm sm:text-base text-white/95 font-medium leading-relaxed">
                आज ही मात्र ₹100 से अपनी डायरेक्ट सेलिंग यात्रा शुरू करें। अपनी यूनिक रेफरल लिंक शेयर
                करें और हर रेफरल पर डायरेक्ट बैंक विथड्रॉल का आनंद लें।
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <button
                onClick={onOpenJoinModal}
                className="btn-tiranga px-7 py-4 rounded-2xl text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap className="w-5 h-5 text-amber-900 fill-amber-900" />
                <span>अभी शुरू करें (Join Now)</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
