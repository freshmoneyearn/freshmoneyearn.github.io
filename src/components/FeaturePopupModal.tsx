import React from 'react';
import { X } from 'lucide-react';
import { PlanType, UserProfile } from '../types';
import { PlansSection } from './PlansSection';
import { TopEarnersSection } from './TopEarnersSection';
import { IncomeCalculator } from './IncomeCalculator';
import { HowItWorks } from './HowItWorks';
import { FaqSection } from './FaqSection';
import { ContactSection } from './ContactSection';
import { FmeCommunityFeed } from './FmeCommunityFeed';
import { PosterArticleSlide } from './PosterArticleSlide';
import { NoticeBanner } from './NoticeBanner';
import { DEMO_USER } from '../services/fmeService';

export type PopupFeatureType =
  | 'plans'
  | 'what-is-fme'
  | 'notice'
  | 'top-earners'
  | 'community'
  | 'calculator'
  | 'how-it-works'
  | 'faq'
  | 'contact';

interface FeaturePopupModalProps {
  activeFeature: PopupFeatureType | null;
  onClose: () => void;
  currentUser: UserProfile | null;
  selectedPlan: PlanType;
  onSelectPlan: (planId: PlanType) => void;
  onOpenJoin: (planId?: PlanType) => void;
  onOpenMessenger: (targetUserId: string) => void;
  onViewCard?: (userId: string) => void;
}

const FEATURE_TITLES: Record<PopupFeatureType, string> = {
  plans: '💎 सर्विस प्लान्स (₹100 · ₹500 · ₹1000)',
  'what-is-fme': '✨ FME क्या है? (प्रमोशनल शोकेस)',
  notice: '📢 विशेष सूचना व कमाई नियम',
  'top-earners': '🏆 टॉप अर्नर्स व लीडरबोर्ड',
  community: '🌐 FME कम्युनिटी व सोशल फ़ीड',
  calculator: '🧮 3-लेवल कमाई कैलकुलेटर',
  'how-it-works': '⚙️ कैसे काम करता है? (How It Works)',
  faq: '❓ अक्सर पूछे जाने वाले सवाल (FAQ)',
  contact: '📞 संपर्क करें व सहायता',
};

export const FeaturePopupModal: React.FC<FeaturePopupModalProps> = ({
  activeFeature,
  onClose,
  currentUser,
  selectedPlan,
  onSelectPlan,
  onOpenJoin,
  onOpenMessenger,
  onViewCard,
}) => {
  if (!activeFeature) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={FEATURE_TITLES[activeFeature]}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl rounded-3xl bg-sky-indradhanush-light dark:bg-sky-indradhanush-dark border-2 border-yellow-400 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Popup Header Bar */}
        <div className="px-4 sm:px-6 py-3 bg-gradient-to-r from-[#0284c7] via-[#0369a1] to-[#0284c7] text-white flex items-center justify-between border-b-2 border-yellow-400/80 shrink-0">
          <h3 className="text-sm sm:text-base font-black text-yellow-300 truncate pr-2">
            {FEATURE_TITLES[activeFeature]}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="पॉपअप बंद करें"
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Popup Content */}
        <div className="overflow-y-auto flex-1 p-2 sm:p-4">
          {activeFeature === 'plans' && (
            <PlansSection
              onSelectPlan={(planId) => {
                onClose();
                onSelectPlan(planId);
              }}
            />
          )}

          {activeFeature === 'what-is-fme' && (
            <PosterArticleSlide
              onStartWithPlan={(planId) => {
                onClose();
                onSelectPlan(planId);
              }}
            />
          )}

          {activeFeature === 'notice' && <NoticeBanner />}

          {activeFeature === 'top-earners' && (
            <TopEarnersSection
              onOpenJoinModal={() => {
                onClose();
                onOpenJoin('500');
              }}
              onViewCard={
                onViewCard
                  ? (cardId) => {
                      onClose();
                      onViewCard(cardId);
                    }
                  : undefined
              }
            />
          )}

          {activeFeature === 'community' && (
            <div className="max-w-4xl mx-auto py-4 px-2">
              <FmeCommunityFeed
                currentUser={currentUser || DEMO_USER}
                onOpenMessengerWithUser={(targetId) => {
                  onClose();
                  onOpenMessenger(targetId);
                }}
                onOpenJoinWithSponsor={() => {
                  onClose();
                  onOpenJoin('500');
                }}
              />
            </div>
          )}

          {activeFeature === 'calculator' && (
            <IncomeCalculator
              onStartWithPlan={(planId) => {
                onClose();
                onSelectPlan(planId);
              }}
            />
          )}

          {activeFeature === 'how-it-works' && (
            <HowItWorks
              onStart={(planId) => {
                onClose();
                onSelectPlan(planId || '500');
              }}
            />
          )}

          {activeFeature === 'faq' && <FaqSection />}

          {activeFeature === 'contact' && <ContactSection initialPlan={selectedPlan} />}
        </div>
      </div>
    </div>
  );
};
