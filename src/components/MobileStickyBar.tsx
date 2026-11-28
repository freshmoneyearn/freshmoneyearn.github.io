import React from 'react';
import { Send, Sparkles, Mail, MessageCircle } from 'lucide-react';
import { CONTACT_EMAIL } from '../data/plans';
import { PlanType } from '../types';

interface MobileStickyBarProps {
  onOpenJoin: (planId?: PlanType) => void;
  onOpenMessenger?: () => void;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({ onOpenJoin, onOpenMessenger }) => {
  const telegramUrl = 'https://t.me/freshmoneyearn';

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 sm:hidden bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-amber-300/60 dark:border-slate-800 p-2 px-2.5 shadow-2xl flex items-center gap-1.5">
      {onOpenMessenger && (
        <button
          type="button"
          onClick={onOpenMessenger}
          aria-label="FME मैसेंजर चैट"
          className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 border border-blue-300/50 flex items-center justify-center shrink-0 active:scale-95 transition-transform shadow-xs relative"
        >
          <MessageCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
        </button>
      )}

      <a
        href={telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Telegram चैनल"
        className="p-2.5 rounded-2xl bg-[#0088cc]/10 dark:bg-[#0088cc]/20 text-[#0088cc] border border-[#0088cc]/40 flex items-center justify-center shrink-0 active:scale-95 transition-transform shadow-xs"
      >
        <Send className="w-5 h-5 text-[#0088cc]" />
      </a>

      <button
        type="button"
        onClick={() => onOpenJoin('500')}
        className="btn-tiranga flex-1 py-2.5 px-3 rounded-2xl text-[11px] font-black flex items-center justify-center gap-1.5 shadow-lg active:scale-95 transition-transform cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-amber-950 fill-amber-950" />
        <span>अभी शुरू करें (₹100 से)</span>
      </button>
    </div>
  );
};
