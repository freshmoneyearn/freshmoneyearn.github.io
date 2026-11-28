/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar, InfoModalType } from './components/Navbar';
import { Hero } from './components/Hero';
import { ImportantUpdatePlanSlider } from './components/ImportantUpdatePlanSlider';
import { FeaturePopupModal, PopupFeatureType } from './components/FeaturePopupModal';
import { ForcePasswordChangeModal } from './components/ForcePasswordChangeModal';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { UserDashboard } from './components/UserDashboard';
import { AdminPanel } from './components/AdminPanel';
import {
  AboutModal,
  PrivacyPolicyModal,
  DeclarationModal,
  UserGuideModal,
  GovernmentRulesModal,
  DisclaimerModal,
} from './components/InfoModals';
import { PublicCardModal } from './components/PublicCardModal';
import { PaymentGatewayModal } from './components/PaymentGatewayModal';
import { ThankYouModal } from './components/ThankYouModal';
import { FmeMessengerModal } from './components/FmeMessengerModal';
import { MessageCircle } from 'lucide-react';
import { PlanType, UserProfile } from './types';
import {
  getCurrentSessionUser,
  setCurrentSessionUser,
  DEFAULT_ADMIN,
  DEMO_USER,
  activateUserPlan,
} from './services/fmeService';
import { validateFirestoreConnection } from './firebase';
import { ToastProvider } from './components/Toast';
import { FmeLogo } from './components/FmeLogo';
import { HomePopupSliderModal } from './components/HomePopupSliderModal';
import { getSystemSettings, getTotalUnreadChatCount } from './services/fmeService';
import { SystemSettings } from './types';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('fme_theme');
      if (savedTheme) {
        return savedTheme === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    return getCurrentSessionUser();
  });

  const [currentView, setCurrentView] = useState<'home' | 'dashboard' | 'admin'>('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'sponsor_join'>('login');
  const [selectedPlanForAuth, setSelectedPlanForAuth] = useState<PlanType>('500');

  // Extra Features Popup Modal (Plans comparison, Top Earners, Community, Calculator, How It Works, FAQ, Contact, etc.)
  const [activePopupFeature, setActivePopupFeature] = useState<PopupFeatureType | null>(null);

  // Digital ID Card Public Search & View Modal
  const [publicCardModalOpen, setPublicCardModalOpen] = useState(false);
  const [publicCardId, setPublicCardId] = useState('');

  // Payment Gateway & Thank You Celebration
  const [paymentGatewayOpen, setPaymentGatewayOpen] = useState(false);
  const [paymentGatewayPlan, setPaymentGatewayPlan] = useState<PlanType>('500');
  const [pendingUtr, setPendingUtr] = useState('');
  const [pendingProofDataUrl, setPendingProofDataUrl] = useState('');
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [thankYouData, setThankYouData] = useState<{
    plan: PlanType;
    fmeId: string;
    amount: number;
    txRef: string;
  } | null>(null);

  // Info Modals (About, Privacy, Declaration, User Guide, Govt Rules, Disclaimer)
  const [activeInfoModal, setActiveInfoModal] = useState<InfoModalType | null>(null);

  // Facebook-Style 1-on-1 Messenger Global State
  const [globalMessengerOpen, setGlobalMessengerOpen] = useState(false);
  const [globalMessengerTargetId, setGlobalMessengerTargetId] = useState<string>('FME_ADMIN');

  // Home Popup 7-Photo Slider State & Global System Settings
  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);
  const [homePopupOpen, setHomePopupOpen] = useState(true);

  // Unread Chat Message Count for Header Notification Badge
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);

  // Initialize and check Firestore connection
  useEffect(() => {
    validateFirestoreConnection();
  }, []);

  // Load system settings (for home popup slider & logo)
  useEffect(() => {
    getSystemSettings().then((s) => {
      setSystemSettings(s);
    });
  }, [currentView]);

  // Real-time unread chat counter for header badge
  useEffect(() => {
    const updateUnread = () => {
      const activeId = currentUser ? currentUser.userId : 'FME_ADMIN';
      const count = getTotalUnreadChatCount(activeId);
      setUnreadChatCount(count);
    };

    updateUnread();
    const handleChatUpdate = () => updateUnread();
    window.addEventListener('fme_chat_updated', handleChatUpdate);
    const interval = setInterval(updateUnread, 3000);

    return () => {
      window.removeEventListener('fme_chat_updated', handleChatUpdate);
      clearInterval(interval);
    };
  }, [currentUser]);

  // Sync dark mode
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('fme_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('fme_theme', 'light');
    }
  }, [isDark]);

  // Check URL params for referral code (?ref=FME1024) and Digital Card (?card=FME1024)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref');
    if (refCode) {
      // Prompt registration if not logged in
      if (!currentUser) {
        setSelectedPlanForAuth('500');
        setAuthModalMode('register');
        setAuthModalOpen(true);
      }
    }

    const cardParam = params.get('card');
    if (cardParam) {
      setPublicCardId(cardParam);
      setPublicCardModalOpen(true);
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleOpenAuth = (mode: 'login' | 'register' | 'sponsor_join' = 'login', planId: PlanType = '500') => {
    // Strict Auth Isolation: Never show Login or Self-Registration to a logged-in user
    if (currentUser) {
      if (mode === 'sponsor_join') {
        setAuthModalMode('sponsor_join');
        setSelectedPlanForAuth(planId);
        setAuthModalOpen(true);
      } else {
        setCurrentView('dashboard');
      }
      return;
    }
    setAuthModalMode(mode);
    setSelectedPlanForAuth(planId);
    setAuthModalOpen(true);
  };

  const handleSelectPlan = (planId: PlanType = '500') => {
    setSelectedPlanForAuth(planId);
    setPaymentGatewayPlan(planId);
    setPaymentGatewayOpen(true);
  };

  const handlePaymentSuccess = async (details: {
    plan: PlanType;
    method: 'upi' | 'stripe' | 'qr';
    utrNumber?: string;
    proofDataUrl?: string;
  }) => {
    const planAmounts: Record<PlanType, number> = {
      '100': 100,
      '500': 500,
      '1000': 1000,
    };

    if (currentUser) {
      await activateUserPlan(currentUser.userId, details.plan);
      const updated: UserProfile = {
        ...currentUser,
        plan: details.plan,
        planStatus: 'active',
      };
      setCurrentUser(updated);
      setCurrentSessionUser(updated);

      setThankYouData({
        plan: details.plan,
        fmeId: currentUser.userId,
        amount: planAmounts[details.plan],
        txRef: details.utrNumber || `FME-PAY-${Date.now()}`,
      });
      setPaymentGatewayOpen(false);
      setThankYouOpen(true);
    } else {
      // New visitor submitted -> close payment gateway & open Login / Register / Join popup
      if (details.utrNumber) setPendingUtr(details.utrNumber);
      if (details.proofDataUrl) setPendingProofDataUrl(details.proofDataUrl);
      setPaymentGatewayOpen(false);
      setSelectedPlanForAuth(details.plan);
      setAuthModalMode('register');
      setAuthModalOpen(true);
    }
  };


  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setCurrentSessionUser(user);
    if (user.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentSessionUser(null);
    setCurrentView('home');
  };

  const handleRefreshUser = (updatedUser: UserProfile) => {
    setCurrentUser(updatedUser);
    setCurrentSessionUser(updatedUser);
  };

  return (
    <ToastProvider>
      <div className="h-dvh w-full max-w-full overflow-hidden bg-sky-indradhanush-light dark:bg-sky-indradhanush-dark text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 relative selection:bg-amber-300 selection:text-slate-950">
        {/* Subtle Platform Official Background Watermark - High Text Legibility */}
        <FmeLogo variant="watermark" className="fixed inset-0 pointer-events-none opacity-[0.02] dark:opacity-[0.03] z-0" />

        {/* Locked Top Header Navigation */}
        <Navbar
          isDark={isDark}
          onToggleTheme={toggleTheme}
          currentUser={currentUser}
          onOpenAuth={(mode) => handleOpenAuth(mode || 'login')}
          onOpenDashboard={() => setCurrentView('dashboard')}
          onOpenAdmin={() => setCurrentView('admin')}
          onOpenModal={(type) => setActiveInfoModal(type)}
          onOpenPublicCard={(cardId) => {
            setPublicCardId(cardId || '');
            setPublicCardModalOpen(true);
          }}
          onOpenPopupFeature={(feature) => setActivePopupFeature(feature)}
          onOpenSponsorJoin={() => handleOpenAuth('sponsor_join', '500')}
          currentView={currentView}
          onNavigateHome={() => {
            setCurrentView('home');
            setTimeout(() => {
              document.getElementById('fme-main-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
            }, 40);
          }}
          onOpenMessenger={() => {
            setGlobalMessengerTargetId('FME_ADMIN');
            setGlobalMessengerOpen(true);
          }}
          unreadChatCount={unreadChatCount}
        />

        {/* 🖼️ HOME PAGE 7-PHOTO POPUP SLIDER MODAL (Natural sizing & Zoom in/out) */}
        {currentView === 'home' && (
          <HomePopupSliderModal
            isOpen={homePopupOpen}
            onClose={() => setHomePopupOpen(false)}
            config={systemSettings?.homeSliderConfig}
            onSelectPlan={handleSelectPlan}
          />
        )}

        {/* Scrollable Middle Content Area (Header & Footer remain locked) */}
        <main id="fme-main-scroll" className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth relative z-10">
          {currentView === 'admin' ? (
            <AdminPanel
              currentUser={currentUser || DEFAULT_ADMIN}
              onBackToApp={() => (currentUser ? setCurrentView('dashboard') : setCurrentView('home'))}
            />
          ) : currentView === 'dashboard' && currentUser ? (
            <UserDashboard
              user={currentUser}
              onLogout={handleLogout}
              onRefreshUser={handleRefreshUser}
              onOpenAdmin={() => setCurrentView('admin')}
              onOpenSponsorJoin={() => handleOpenAuth('sponsor_join', '500')}
            />
          ) : (
            /* Clean Home Page: Welcome Design + Important Update & Plan Slider Only */
            <>
              <Hero
                currentUser={currentUser}
                onOpenJoin={(planId) => handleSelectPlan(planId || '500')}
                onOpenDashboard={() => setCurrentView('dashboard')}
                onOpenSponsorJoin={() => handleOpenAuth('sponsor_join', '500')}
                onOpenCalculator={() => setActivePopupFeature('calculator')}
              />

              <ImportantUpdatePlanSlider
                currentUser={currentUser}
                systemSettings={systemSettings}
                onSelectPlan={(planId) => handleSelectPlan(planId)}
                onOpenPopupFeature={(feature) => setActivePopupFeature(feature)}
                onSponsorJoin={(planId) => handleOpenAuth('sponsor_join', planId || '500')}
              />
            </>
          )}
        </main>

        {/* Locked Bottom Footer */}
        <Footer
          currentUser={currentUser}
          onOpenModal={(type) => setActiveInfoModal(type)}
          onOpenAuth={(mode) => handleOpenAuth(mode || 'login')}
          onOpenDashboard={() => setCurrentView('dashboard')}
          onOpenSponsorJoin={() => handleOpenAuth('sponsor_join', '500')}
          onOpenPopupFeature={(feature) => setActivePopupFeature(feature)}
          onNavigateSection={(selector) => {
            setCurrentView('home');
            setTimeout(() => {
              if (!selector || selector === '#home') {
                document.getElementById('fme-main-scroll')?.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
              }
            }, 60);
          }}
        />

        {/* Floating Quick Messenger Button (Positioned neatly above locked footer) */}
        <button
          type="button"
          onClick={() => {
            setGlobalMessengerTargetId('FME_ADMIN');
            setGlobalMessengerOpen(true);
          }}
          aria-label="FME मैसेंजर चैट"
          className="fixed bottom-20 sm:bottom-24 right-3 sm:right-6 z-40 p-3 sm:p-3.5 rounded-full bg-linear-to-r from-blue-600 via-indigo-600 to-sky-500 text-white shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 border-2 border-white/80 cursor-pointer"
        >
          <span className="relative flex items-center justify-center">
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full animate-ping" />
          </span>
          <span className="hidden sm:inline text-xs font-black tracking-tight pr-1">
            FME मैसेंजर
          </span>
        </button>

        {/* Unified Auth, Registration & Sponsor-Join Modal */}
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialMode={authModalMode}
          initialPlan={selectedPlanForAuth}
          loggedInSponsor={currentUser}
          initialUtr={pendingUtr}
          initialProofDataUrl={pendingProofDataUrl}
          onLoginSuccess={handleLoginSuccess}
        />

        {/* Extra Features Popup Modal (All menu features open cleanly as popups) */}
        <FeaturePopupModal
          activeFeature={activePopupFeature}
          onClose={() => setActivePopupFeature(null)}
          currentUser={currentUser}
          selectedPlan={selectedPlanForAuth}
          onSelectPlan={(planId) => handleSelectPlan(planId)}
          onOpenJoin={(planId) =>
            handleOpenAuth(currentUser ? 'sponsor_join' : 'register', planId || '500')
          }
          onOpenMessenger={(targetId) => {
            setGlobalMessengerTargetId(targetId);
            setGlobalMessengerOpen(true);
          }}
          onViewCard={(cardId) => {
            setPublicCardId(cardId);
            setPublicCardModalOpen(true);
          }}
        />

        {/* Mandatory First-Login Private Password Change Popup (For Sponsor-Created Members) */}
        {currentUser && (
          <ForcePasswordChangeModal
            isOpen={Boolean(currentUser.mustChangePassword)}
            user={currentUser}
            onPasswordUpdated={handleRefreshUser}
            onLogout={handleLogout}
          />
        )}

        {/* Public Digital ID Card Viewer Modal */}
        <PublicCardModal
          isOpen={publicCardModalOpen}
          onClose={() => setPublicCardModalOpen(false)}
          initialUserId={publicCardId}
          currentUser={currentUser}
          onJoinWithSponsor={(_spId, plan) => {
            setSelectedPlanForAuth(plan);
            handleOpenAuth('register', plan);
          }}
        />

        {/* Instant Payment Gateway Modal */}
        <PaymentGatewayModal
          isOpen={paymentGatewayOpen}
          onClose={() => setPaymentGatewayOpen(false)}
          selectedPlan={paymentGatewayPlan}
          currentUser={currentUser}
          onPaymentSuccess={handlePaymentSuccess}
        />

        {/* Thank You Celebration Modal */}
        {thankYouData && (
          <ThankYouModal
            isOpen={thankYouOpen}
            onClose={() => setThankYouOpen(false)}
            user={currentUser || { ...DEMO_USER, userId: thankYouData.fmeId, plan: thankYouData.plan }}
            planId={thankYouData.plan}
            utrNumber={thankYouData.txRef}
            onGoToDashboard={() => {
              setThankYouOpen(false);
              if (currentUser) {
                setCurrentView('dashboard');
              } else {
                handleOpenAuth('login', thankYouData.plan);
              }
            }}
            onViewDigitalCard={() => {
              setThankYouOpen(false);
              if (currentUser) {
                setCurrentView('dashboard');
              } else {
                setPublicCardId(thankYouData.fmeId);
                setPublicCardModalOpen(true);
              }
            }}
          />
        )}

        {/* Info Modals */}
        <AboutModal
          isOpen={activeInfoModal === 'about'}
          onClose={() => setActiveInfoModal(null)}
        />
        <PrivacyPolicyModal
          isOpen={activeInfoModal === 'privacy'}
          onClose={() => setActiveInfoModal(null)}
        />
        <DeclarationModal
          isOpen={activeInfoModal === 'declaration'}
          onClose={() => setActiveInfoModal(null)}
        />
        <UserGuideModal
          isOpen={activeInfoModal === 'guide'}
          onClose={() => setActiveInfoModal(null)}
        />
        <GovernmentRulesModal
          isOpen={activeInfoModal === 'govt'}
          onClose={() => setActiveInfoModal(null)}
        />
        <DisclaimerModal
          isOpen={activeInfoModal === 'disclaimer'}
          onClose={() => setActiveInfoModal(null)}
        />

        {/* 💬 Global Facebook-Style 1-on-1 Messenger Chat */}
        <FmeMessengerModal
          isOpen={globalMessengerOpen}
          onClose={() => setGlobalMessengerOpen(false)}
          currentUser={currentUser || DEMO_USER}
          initialTargetUserId={globalMessengerTargetId}
        />
      </div>
    </ToastProvider>
  );
}

