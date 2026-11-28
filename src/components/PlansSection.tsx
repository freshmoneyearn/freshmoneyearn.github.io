import React from 'react';
import { PLANS } from '../data/plans';
import { PlanType } from '../types';
import { Check, Sparkles, ArrowRight } from 'lucide-react';

interface PlansSectionProps {
  onSelectPlan: (planId: PlanType) => void;
}

export const PlansSection: React.FC<PlansSectionProps> = ({ onSelectPlan }) => {
  return (
    <section id="plans" className="py-12 sm:py-16 bg-slate-100/60 dark:bg-slate-900/40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <span className="inline-block px-3 py-1 rounded-full bg-white/95 dark:bg-slate-900/90 border border-amber-400/60 text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300 shadow-xs">
            🇮🇳 भारत की नंबर 1 डायरेक्ट सेलिंग सर्विस • एक्टिवेशन प्लान्स
          </span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-slate-950 dark:text-white mt-2">
            अपने बजट के अनुसार <span className="text-rainbow">प्लान चुनें</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 font-semibold mt-2">
            केवल <strong>₹100</strong>, <strong>₹500</strong> या <strong>₹1000</strong> से अपनी सर्विस शुरू करें और 3 LEVEL तक कमाई का लाभ उठाएं।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {PLANS.map((plan) => {
            const isPopular = plan.popular;

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition-all duration-200 ${
                  isPopular
                    ? 'bg-white/95 dark:bg-slate-900/95 border-3 border-amber-400 shadow-2xl ring-4 ring-amber-400/20 md:-translate-y-2'
                    : 'bg-white/90 dark:bg-slate-900/90 border-2 border-slate-200 dark:border-slate-800 shadow-lg hover:border-amber-400/60'
                }`}
              >
                {/* Popular Pill badge */}
                {isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 text-[11px] sm:text-xs font-black px-3 sm:px-4 py-1 rounded-full shadow-lg flex items-center gap-1 border border-white whitespace-nowrap max-w-[90%]">
                    <Sparkles className="w-3.5 h-3.5 fill-slate-950 shrink-0" />
                    <span className="truncate">{plan.badge}</span>
                  </div>
                )}

                <div>
                  {!isPopular && plan.badge && (
                    <span className="inline-block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                      {plan.badge}
                    </span>
                  )}

                  <h3 className="text-xl font-black text-slate-950 dark:text-white">
                    {plan.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1 font-medium">
                    {plan.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-black text-slate-950 dark:text-white">
                        ₹{plan.price}
                      </span>
                      <span className="text-xs text-slate-700 dark:text-slate-300 font-bold">
                        / वन-टाइम एक्टिवेशन
                      </span>
                    </div>
                  </div>

                  {/* Explicit Condition Highlight Box */}
                  <div className="mt-4 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-xs text-amber-950 dark:text-amber-100 font-bold leading-relaxed">
                    <strong>कमाई नियम:</strong> {plan.ruleText}
                  </div>

                  {/* 3-Level Commission Highlights */}
                  <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="text-xs font-black text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                      तीन LEVEL इनकम प्रति मेंबर:
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-800 dark:text-slate-200 font-bold">LEVEL-1 (डायरेक्ट):</span>
                      <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                        ₹{plan.payoutPerPerson.level1}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-800 dark:text-slate-200 font-bold">LEVEL-2 (टीम लेवल):</span>
                      <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                        ₹{plan.payoutPerPerson.level2}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-800 dark:text-slate-200 font-bold">LEVEL-3 (पैसिव इनकम):</span>
                      <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                        ₹{plan.payoutPerPerson.level3}
                      </span>
                    </div>
                  </div>

                  {/* Feature list */}
                  <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-semibold">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    className={`w-full py-3.5 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isPopular
                        ? 'btn-tiranga shadow-lg'
                        : plan.id === '100'
                        ? 'btn-tiranga-saffron'
                        : 'btn-tiranga-green'
                    }`}
                  >
                    <span>₹{plan.price} प्लान से शुरू करें</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
