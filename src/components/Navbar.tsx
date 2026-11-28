import React, { useState } from 'react';
import {
  Menu,
  X,
  TrendingUp,
  User,
  ShieldCheck,
  Sparkles,
  BookOpen,
  Info,
  FileText,
  HelpCircle,
  LogIn,
  UserPlus,
  LayoutDashboard,
  Search,
  CreditCard,
  Award,
  MessageCircle,
  MessageSquare,
  Lock,
  Home,
  Crown,
  Calculator,
  Megaphone,
  Workflow,
  HelpCircle as QuestionIcon,
  Phone,
  LayoutGrid,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { UserProfile } from '../types';
import { FmeLogo } from './FmeLogo';
import { LiveAnnouncementBar } from './LiveAnnouncementBar';
import { PopupFeatureType } from './FeaturePopupModal';

export type InfoModalType = 'about' | 'privacy' | 'declaration' | 'guide' | 'govt' | 'disclaimer';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  currentUser: UserProfile | null;
  onOpenAuth: (mode?: 'login' | 'register' | 'sponsor_join') => void;
  onOpenDashboard: () => void;
  onOpenAdmin: () => void;
  onOpenModal: (type: InfoModalType) => void;
  onOpenPublicCard: (cardId?: string) => void;
  onOpenPopupFeature?: (feature: PopupFeatureType) => void;
  onOpenSponsorJoin?: () => void;
  currentView: 'home' | 'dashboard' | 'admin';
  onNavigateHome: () => void;
  onOpenMessenger?: () => void;
  unreadChatCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  isDark,
  onToggleTheme,
  currentUser,
  onOpenAuth,
  onOpenDashboard,
  onOpenAdmin,
  onOpenModal,
  onOpenPublicCard,
  onOpenPopupFeature,
  onOpenSponsorJoin,
  currentView,
  onNavigateHome,
  onOpenMessenger,
  unreadChatCount = 0,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickSearchId, setQuickSearchId] = useState('');

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (quickSearchId.trim()) {
      onOpenPublicCard(quickSearchId.trim());
      setQuickSearchId('');
    } else {
      onOpenPublicCard();
    }
  };

  const handleFeatureClick = (feature: PopupFeatureType, fallbackSelector: string) => {
    setMobileMenuOpen(false);
    if (onOpenPopupFeature) {
      onOpenPopupFeature(feature);
      return;
    }
    if (currentView !== 'home') {
      onNavigateHome();
      setTimeout(() => {
        document.querySelector(fallbackSelector)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.querySelector(fallbackSelector)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header className="shrink-0 relative z-40 w-full bg-gradient-to-r from-[#0284c7] via-[#0369a1] to-[#0284c7] text-white shadow-lg border-b-2 border-yellow-400/80 transition-colors">
      {/* 🔴 LIVE WEB INFORMATION RUNNING ANNOUNCEMENT TICKER */}
      <LiveAnnouncementBar
        onOpenPlans={() => handleFeatureClick('plans', '#plans')}
        onOpenPublicCard={() => onOpenPublicCard()}
        onOpenModal={(type) => onOpenModal(type)}
      />

      <div className="max-w-7xl mx-auto px-2 sm:px-4 md:px-6 lg:px-8 w-full">
        {/* Top Header Row — Responsive flex-wrap so nothing ever overflows or gets cut off */}
        <div className="flex flex-wrap items-center justify-between gap-2 py-2 min-h-[54px] w-full">
          {/* Logo / Brand Name (Strictly Single Line, Crystal Clear & Never Wrapped) */}
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 group focus:outline-none p-0.5 text-left cursor-pointer shrink-0 hover:opacity-95 transition-opacity select-none max-w-full"
            title="FRESH MONEY EARN (FME) - होम पेज"
          >
            <FmeLogo variant="single-line" size="xs" withGlow={true} showTagline={false} className="sm:hidden" />
            <FmeLogo variant="single-line" size="sm" withGlow={true} showTagline={false} className="hidden sm:flex" />
          </button>

          {/* Mobile Top-Right Controls: Always Visible Theme Toggle + Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0 ml-auto">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'मेनू बंद करें' : 'मेनू खोलें'}
              title="सभी ऑप्शन्स व नेविगेशन मेनू"
              className="px-2.5 py-1.5 text-xs font-black rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 border border-yellow-200 shadow-sm flex items-center gap-1 cursor-pointer active:scale-95 transition-all shrink-0"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4 text-slate-950 shrink-0" />
              ) : (
                <Menu className="w-4 h-4 text-slate-950 shrink-0" />
              )}
              <span className="whitespace-nowrap">मेनू</span>
            </button>
          </div>

          {/* Flipkart Style Global ID Card Search Bar (Desktop Extra-Large Screens) */}
          <form
            onSubmit={handleQuickSearchSubmit}
            className="hidden xl:flex items-center flex-1 max-w-xs mx-2 relative"
          >
            <input
              type="text"
              value={quickSearchId}
              onChange={(e) => setQuickSearchId(e.target.value)}
              placeholder="FME डिजिटल ID सर्च करें (उदा. FME1024)..."
              className="w-full bg-white text-slate-900 placeholder:text-slate-400 text-xs font-semibold pl-3 pr-9 py-1.5 rounded-xl shadow-inner focus:outline-none focus:ring-2 focus:ring-[#ffe11b]"
            />
            <button
              type="submit"
              title="सर्च करें"
              className="absolute right-0 top-0 bottom-0 px-2.5 bg-[#0284c7] hover:bg-sky-700 text-white rounded-r-xl flex items-center justify-center cursor-pointer transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Desktop Navigation Links — flex-wrap prevents clipping; extra features open in Popup Modal */}
          <nav className="hidden lg:flex flex-wrap items-center gap-2 xl:gap-3 text-xs font-bold text-white">
            <button
              type="button"
              onClick={onNavigateHome}
              className="hover:text-yellow-300 transition-colors cursor-pointer py-1 whitespace-nowrap"
            >
              होम
            </button>
            <button
              type="button"
              onClick={() => handleFeatureClick('what-is-fme', '#what-is-fme-poster')}
              className="hover:text-yellow-300 transition-colors cursor-pointer py-1 flex items-center gap-1 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
              <span>FME क्या है?</span>
            </button>
            <button
              type="button"
              onClick={() => handleFeatureClick('plans', '#plans')}
              className="hover:text-yellow-300 transition-colors cursor-pointer py-1 whitespace-nowrap"
            >
              प्लान्स
            </button>
            <button
              type="button"
              onClick={() => handleFeatureClick('top-earners', '#top-earners')}
              className="px-2 py-1 rounded-full bg-gradient-to-r from-amber-400/25 to-orange-500/25 border border-amber-300/60 hover:border-amber-300 text-amber-200 transition-all cursor-pointer flex items-center gap-1 shadow-sm whitespace-nowrap"
            >
              <Award className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-pulse" />
              <span>टॉप अर्नर्स</span>
            </button>
            <button
              type="button"
              onClick={() => handleFeatureClick('community', '#community')}
              className="hover:text-yellow-300 transition-colors cursor-pointer py-1 flex items-center gap-1 whitespace-nowrap"
            >
              <span>🌐 कम्युनिटी</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenPublicCard()}
              className="px-2 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-yellow-200 transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>ID कार्ड</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="px-2.5 py-1 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shadow-xs"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>सभी मेनू</span>
            </button>
          </nav>

          {/* Desktop Right Action Buttons — flex-wrap ensures zero overflow */}
          <div className="hidden lg:flex flex-wrap items-center gap-1.5 shrink-0">
            {/* 🔒 Admin Panel */}
            <button
              type="button"
              onClick={onOpenAdmin}
              title="एडमिन पैनल (मास्टर सुरक्षा लॉक)"
              className="px-2.5 py-1.5 text-xs font-black rounded-xl bg-gradient-to-r from-purple-800 via-indigo-900 to-purple-900 hover:from-purple-900 hover:to-indigo-950 text-yellow-300 transition-all cursor-pointer flex items-center gap-1 shadow-sm border border-purple-400/60 active:scale-95 shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300/30 shrink-0" />
              <span className="whitespace-nowrap">एडमिन</span>
            </button>

            {/* 🔑 Auth Isolation: If logged in show Dashboard + Sponsor Join ONLY (no Login/Self-Register) */}
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  title="यूज़र डैशबोर्ड खोलें"
                  className="px-3 py-1.5 text-xs font-black rounded-xl bg-[#ffe11b] hover:bg-yellow-400 text-slate-900 shadow-sm transition-all cursor-pointer flex items-center gap-1.5 shrink-0 active:scale-95 border border-yellow-300"
                >
                  <img
                    src={currentUser.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}
                    alt="User"
                    className="w-4 h-4 rounded-full object-cover border border-slate-900 shrink-0"
                  />
                  <span className="whitespace-nowrap font-black">डैशबोर्ड</span>
                </button>
                {onOpenSponsorJoin && (
                  <button
                    type="button"
                    onClick={onOpenSponsorJoin}
                    title="अपने Sponsor ID से नया मेंबर जोड़ें"
                    className="btn-tiranga px-2.5 py-1.5 text-xs font-black rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1 active:scale-95 shrink-0"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                    <span className="whitespace-nowrap">+ मेंबर जोड़ें</span>
                  </button>
                )}
              </>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  title="लॉगिन करें"
                  className="px-2.5 py-1.5 text-xs font-black rounded-xl bg-white hover:bg-slate-100 text-sky-800 shadow-sm transition-all cursor-pointer flex items-center gap-1 active:scale-95 border border-white/80 shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="whitespace-nowrap">Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  title="नया रजिस्ट्रेशन"
                  className="btn-tiranga px-2.5 py-1.5 text-xs font-black rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1 active:scale-95 shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                  <span className="whitespace-nowrap">Join</span>
                </button>
              </div>
            )}

            {/* 💬 Private Chat */}
            {onOpenMessenger && (
              <button
                type="button"
                onClick={onOpenMessenger}
                title="FME प्राइवेट चैट (Pvt Chat)"
                className="relative px-2.5 py-1.5 text-xs font-black rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer flex items-center gap-1 shadow-sm border border-emerald-400/50 active:scale-95 shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5 text-white shrink-0" />
                <span className="whitespace-nowrap">चैट</span>
                {unreadChatCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse border-2 border-[#0284c7] shadow-md">
                    {unreadChatCount > 99 ? '99+' : unreadChatCount}
                  </span>
                )}
              </button>
            )}

            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
          </div>
        </div>

        {/* 📱 MOBILE QUICK-ACCESS FLEX-WRAP ACTION ROW (< lg SCREENS):
            Uses responsive flex-wrap so buttons wrap automatically without cutting off or scrolling */}
        <div className="lg:hidden flex flex-wrap items-center gap-1.5 pb-2 pt-1.5 w-full border-t border-sky-400/25">
          {/* 1. 🔒 एडमिन पैनल */}
          <button
            type="button"
            onClick={onOpenAdmin}
            title="एडमिन पैनल (मास्टर सुरक्षा लॉक)"
            className="flex-1 min-w-[60px] py-1.5 px-1.5 sm:px-2 text-[11px] font-black rounded-xl bg-gradient-to-r from-purple-800 via-indigo-900 to-purple-900 text-yellow-300 border border-purple-300/60 shadow-sm flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
          >
            <Lock className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
            <span className="whitespace-nowrap">एडमिन</span>
          </button>

          {/* 2. 🔑 Login या 👤 डैशबोर्ड + मेंबर जोड़ें */}
          {currentUser ? (
            <>
              <button
                type="button"
                onClick={onOpenDashboard}
                title="यूज़र डैशबोर्ड"
                className="flex-1 min-w-[68px] py-1.5 px-1.5 sm:px-2 text-[11px] font-black rounded-xl bg-[#ffe11b] text-slate-950 border border-yellow-300 shadow-sm flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                <span className="whitespace-nowrap">डैशबोर्ड</span>
              </button>
              {onOpenSponsorJoin && (
                <button
                  type="button"
                  onClick={onOpenSponsorJoin}
                  title="अपनी ID से नया मेंबर जोड़ें"
                  className="flex-1 min-w-[74px] btn-tiranga py-1.5 px-1.5 sm:px-2 text-[11px] font-black rounded-xl shadow-sm flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
                >
                  <UserPlus className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                  <span className="whitespace-nowrap">+ मेंबर</span>
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                title="लॉगिन करें"
                className="flex-1 min-w-[60px] py-1.5 px-1.5 sm:px-2 text-[11px] font-black rounded-xl bg-white text-sky-900 border border-white shadow-sm flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className="whitespace-nowrap">Login</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                title="नया रजिस्ट्रेशन"
                className="flex-1 min-w-[56px] btn-tiranga py-1.5 px-1.5 sm:px-2 text-[11px] font-black rounded-xl shadow-sm flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
              >
                <UserPlus className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                <span className="whitespace-nowrap">Join</span>
              </button>
            </>
          )}

          {/* 3. 💬 प्राइवेट चैट */}
          {onOpenMessenger && (
            <button
              type="button"
              onClick={onOpenMessenger}
              title="FME प्राइवेट चैट"
              className="relative flex-1 min-w-[56px] py-1.5 px-1.5 sm:px-2 text-[11px] font-black rounded-xl bg-emerald-600 text-white border border-emerald-400/60 shadow-sm flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
            >
              <MessageSquare className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="whitespace-nowrap">चैट</span>
              {unreadChatCount > 0 && (
                <span className="ml-0.5 min-w-[16px] h-[16px] px-1 bg-red-600 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-pulse border border-white shadow-sm">
                  {unreadChatCount > 99 ? '99+' : unreadChatCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>

      {/* 🌟 FME ALL OPTIONS & SERVICES POPUP MODAL ("button pop up me open hona chahiye")
          Non-scrolling header, opens as a beautiful, high-contrast, centered modal dialog */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="FME क्विक मेनू & सेवाएं पॉपअप"
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border-2 border-yellow-400 rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden text-slate-900 dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#0284c7] via-[#0369a1] to-[#0284c7] text-white px-4 py-3 flex items-center justify-between border-b-2 border-yellow-400/80 shrink-0">
              <div className="flex items-center gap-2">
                <FmeLogo variant="icon" size="xs" withGlow={true} />
                <div>
                  <h3 className="text-sm font-black text-yellow-300 flex items-center gap-1.5">
                    <span>FME ऑल ऑप्शन्स मेनू</span>
                    <span className="text-[9px] bg-yellow-400 text-slate-950 px-1.5 py-0.5 rounded font-black">
                      पॉपअप
                    </span>
                  </h3>
                  <p className="text-[10px] text-sky-100 font-semibold">सभी सुविधाएं व लिंक्स 1-क्लिक में</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center font-black cursor-pointer transition-colors active:scale-90"
                aria-label="बंद करें"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-3 sm:p-4 overflow-y-auto space-y-3.5 divide-y divide-slate-100 dark:divide-slate-800">
              {/* 1. High Priority Direct Action Cards — stack vertically on small screens */}
              <div className="flex flex-col sm:grid sm:grid-cols-2 gap-2 pt-1">
                {/* 🔒 Master Admin Button */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="w-full p-3 rounded-xl bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-950 text-left border-2 border-yellow-400/80 shadow-md cursor-pointer hover:brightness-110 active:scale-98 transition-all flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="p-1.5 rounded-lg bg-yellow-400/25 text-yellow-300">
                      <Lock className="w-4 h-4 text-yellow-300" />
                    </span>
                    <span className="text-[9px] font-black uppercase bg-yellow-400 text-purple-950 px-1.5 py-0.5 rounded">
                      मास्टर लॉक
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-black text-yellow-300">🔒 एडमिन पैनल</div>
                    <div className="text-[10px] text-purple-200 font-medium">पासवर्ड व मास्टर कंट्रोल</div>
                  </div>
                </button>

                {/* 🔑 Login / Dashboard Button */}
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenDashboard();
                    }}
                    className="w-full p-3 rounded-xl bg-gradient-to-br from-sky-600 to-blue-700 text-left border-2 border-sky-300 shadow-md cursor-pointer hover:brightness-110 active:scale-98 transition-all flex flex-col justify-between text-white"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="p-1.5 rounded-lg bg-white/20">
                        <LayoutDashboard className="w-4 h-4 text-white" />
                      </span>
                      <span className="text-[9px] font-black uppercase bg-emerald-400 text-slate-950 px-1.5 py-0.5 rounded">
                        सत्यापित
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-black">👤 यूज़र डैशबोर्ड</div>
                      <div className="text-[10px] text-sky-100 font-medium break-all">{currentUser.userId}</div>
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('login');
                    }}
                    className="w-full p-3 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 text-left border-2 border-yellow-300 shadow-md cursor-pointer hover:brightness-110 active:scale-98 transition-all flex flex-col justify-between text-slate-950"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="p-1.5 rounded-lg bg-slate-950/15">
                        <LogIn className="w-4 h-4 text-slate-950" />
                      </span>
                      <span className="text-[9px] font-black uppercase bg-slate-950 text-yellow-400 px-1.5 py-0.5 rounded">
                        लॉगिन
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-black">🔑 सदस्य लॉगिन</div>
                      <div className="text-[10px] text-slate-900 font-medium">आईडी व पासवर्ड से प्रवेश</div>
                    </div>
                  </button>
                )}

                {/* ➕ Sponsor-Assisted Join (If logged in) OR Self-Registration (If guest) */}
                {currentUser ? (
                  onOpenSponsorJoin && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenSponsorJoin();
                      }}
                      className="w-full p-3 rounded-xl btn-tiranga text-left shadow-md cursor-pointer hover:brightness-110 active:scale-98 transition-all flex flex-col justify-between text-slate-950"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="p-1.5 rounded-lg bg-slate-950/15">
                          <UserPlus className="w-4 h-4 text-slate-950" />
                        </span>
                        <span className="text-[9px] font-black uppercase bg-slate-950 text-white px-1.5 py-0.5 rounded">
                          स्पॉन्सर ID लॉक
                        </span>
                      </div>
                      <div>
                        <div className="text-xs font-black">➕ नया मेंबर जोड़ें</div>
                        <div className="text-[10px] text-slate-900 font-medium">अपने नेटवर्क में टीम जोड़ें</div>
                      </div>
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('register');
                    }}
                    className="w-full p-3 rounded-xl btn-tiranga text-left shadow-md cursor-pointer hover:brightness-110 active:scale-98 transition-all flex flex-col justify-between text-slate-950"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="p-1.5 rounded-lg bg-slate-950/15">
                        <UserPlus className="w-4 h-4 text-slate-950" />
                      </span>
                      <span className="text-[9px] font-black uppercase bg-slate-950 text-white px-1.5 py-0.5 rounded">
                        फ्री जॉइन
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-black">➕ नया रजिस्ट्रेशन (Join FME)</div>
                      <div className="text-[10px] text-slate-800 font-medium">स्पॉन्सर आईडी से जुड़ें</div>
                    </div>
                  </button>
                )}

                {/* 💬 Private Chat Button */}
                {onOpenMessenger && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenMessenger();
                    }}
                    className={`w-full p-3 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-left border border-emerald-400 shadow-md cursor-pointer hover:brightness-110 active:scale-98 transition-all flex flex-col justify-between text-white ${
                      currentUser ? 'sm:col-span-1' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="p-1.5 rounded-lg bg-white/20">
                        <MessageSquare className="w-4 h-4 text-white" />
                      </span>
                      {unreadChatCount > 0 ? (
                        <span className="text-[9px] font-black uppercase bg-red-600 text-white px-1.5 py-0.5 rounded-full animate-pulse">
                          {unreadChatCount} नया संदेश
                        </span>
                      ) : (
                        <span className="text-[9px] font-black uppercase bg-emerald-400 text-slate-950 px-1.5 py-0.5 rounded">
                          लाइव
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-black">💬 प्राइवेट चैट (Pvt Chat)</div>
                      <div className="text-[10px] text-emerald-100 font-medium">एडमिन व मेंबर्स से संवाद</div>
                    </div>
                  </button>
                )}
              </div>

              {/* 2. Quick Search ID inside Popup */}
              <div className="pt-3">
                <div className="text-[11px] font-black text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-sky-500" />
                  <span>सत्यापित FME डिजिटल ID कार्ड सर्च</span>
                </div>
                <form onSubmit={handleQuickSearchSubmit} className="relative flex items-center">
                  <input
                    type="text"
                    value={quickSearchId}
                    onChange={(e) => setQuickSearchId(e.target.value)}
                    placeholder="FME डिजिटल ID डालें (उदा. FME1024)..."
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs font-semibold pl-3 pr-16 py-2 rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1 bottom-1 px-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg text-xs cursor-pointer flex items-center gap-1"
                  >
                    <Search className="w-3 h-3" />
                    <span>सर्च</span>
                  </button>
                </form>
              </div>

              {/* 3. Platform Navigation Items (All Extra Systems inside Popup Modal) */}
              <div className="pt-3">
                <div className="text-[11px] font-black text-slate-700 dark:text-slate-300 mb-2">
                  सभी प्लेटफॉर्म सेवाएं & पॉपअप मेनू
                </div>
                <div className="flex flex-col sm:grid sm:grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateHome();
                    }}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Home className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>🏠 होम पेज</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('what-is-fme', '#what-is-fme-poster')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>✨ FME क्या है?</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('plans', '#plans')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>💎 प्लान्स ₹100-₹1000</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('notice', '#notice')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Megaphone className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>📢 जरूरी सूचना & अपडेट</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('top-earners', '#top-earners')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-yellow-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Award className="w-4 h-4 text-yellow-500 shrink-0" />
                    <span>🏆 टॉप अर्नर्स</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('community', '#community')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <MessageSquare className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>🌐 कम्युनिटी फ़ीड</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('calculator', '#calculator')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Calculator className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span>🧮 कमाई कैलकुलेटर</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('how-it-works', '#how-it-works')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Workflow className="w-4 h-4 text-teal-500 shrink-0" />
                    <span>⚙️ कैसे काम करता है?</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('faq', '#faq')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <QuestionIcon className="w-4 h-4 text-violet-500 shrink-0" />
                    <span>❓ सवाल-जवाब (FAQ)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFeatureClick('contact', '#contact')}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>📞 संपर्क & सहायता</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenPublicCard();
                    }}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <CreditCard className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>🪪 ID कार्ड सर्च</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenModal('govt');
                    }}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>⚖️ Govt रूल्स</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenModal('guide');
                    }}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <BookOpen className="w-4 h-4 text-cyan-500 shrink-0" />
                    <span>📖 यूजर गाइड & FAQ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenModal('about');
                    }}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Info className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>ℹ️ अबाउट FME</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenModal('disclaimer');
                    }}
                    className="w-full p-2.5 rounded-xl text-left bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>⚠️ डिक्लरेशन व नीति</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">
                100% लीगल डायरेक्ट सेलिंग प्लेटफॉर्म
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-black cursor-pointer"
              >
                बंद करें (Close)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

