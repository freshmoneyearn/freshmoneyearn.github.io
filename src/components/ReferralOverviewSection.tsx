import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Trophy,
  Target,
  CheckCircle2,
  Share2,
  Copy,
  CheckCheck,
  MessageSquare,
  UserPlus,
  Send,
  Smartphone,
  Clock,
  PlusCircle,
  Trash2,
  Users,
  Globe,
  History,
  QrCode,
} from 'lucide-react';
import { Plan, ShareLogEntry, ShareLogPlatform, UserProfile } from '../types';

interface ReferralOverviewSectionProps {
  user: UserProfile;
  planInfo: Plan;
  referralLink: string;
  directReferralsCount: number;
  totalTeamCount: number;
  copiedLink: boolean;
  onCopyLink: () => void;
  onShareWhatsApp: () => void;
  onOpenSocialShare: () => void;
  onOpenPersonalQr: () => void;
  onOpenSponsorJoin?: () => void;
  onRecordShare: (entry: {
    platform: ShareLogPlatform;
    targetContact?: string;
    templateUsed?: string;
  }) => Promise<void> | void;
  onDeleteShareLog: (logId: string) => Promise<void> | void;
}

interface MilestoneTier {
  target: number;
  title: string;
  badge: string;
}

const MILESTONE_TIERS: MilestoneTier[] = [
  { target: 3, title: 'स्टार्टर पार्टनर', badge: '🚀 लेवल 1 अनलॉक' },
  { target: 5, title: 'राइजिंग स्टार', badge: '⚡ फास्ट ग्रोथ' },
  { target: 10, title: 'एलीट प्रमोटर', badge: '💎 एलीट क्लब' },
  { target: 25, title: 'सुपर क्राउन लीडर', badge: '👑 क्राउन टियर' },
  { target: 50, title: 'डायमंड आइकॉन', badge: '🏆 टॉप अर्नर' },
];

const MANUAL_PLATFORMS: ShareLogPlatform[] = [
  'WhatsApp',
  'Telegram',
  'Direct Contact',
  'Facebook',
  'SMS',
  'Other App',
];

const getPlatformBadge = (platform: ShareLogPlatform) => {
  switch (platform) {
    case 'WhatsApp':
      return {
        bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        icon: <MessageSquare className="w-3.5 h-3.5" />,
      };
    case 'Telegram':
      return {
        bg: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800',
        icon: <Send className="w-3.5 h-3.5" />,
      };
    case 'Copy Link':
    case 'Copy ID':
      return {
        bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        icon: <Copy className="w-3.5 h-3.5" />,
      };
    case 'Direct Contact':
      return {
        bg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800',
        icon: <Users className="w-3.5 h-3.5" />,
      };
    case 'SMS':
      return {
        bg: 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200 dark:border-teal-800',
        icon: <Smartphone className="w-3.5 h-3.5" />,
      };
    default:
      return {
        bg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
        icon: <Globe className="w-3.5 h-3.5" />,
      };
  }
};

export const ReferralOverviewSection: React.FC<ReferralOverviewSectionProps> = ({
  user,
  planInfo,
  referralLink,
  directReferralsCount,
  totalTeamCount,
  copiedLink,
  onCopyLink,
  onShareWhatsApp,
  onOpenSocialShare,
  onOpenPersonalQr,
  onOpenSponsorJoin,
  onRecordShare,
  onDeleteShareLog,
}) => {
  const [contactInput, setContactInput] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<ShareLogPlatform>('WhatsApp');
  const [logFilter, setLogFilter] = useState<string>('all');
  const [submittingLog, setSubmittingLog] = useState(false);

  const shareLogs: ShareLogEntry[] = useMemo(
    () => (Array.isArray(user.shareLogs) ? user.shareLogs : []),
    [user.shareLogs]
  );

  // Compute current vs next milestone dynamically
  const milestoneInfo = useMemo(() => {
    const current = Math.max(0, directReferralsCount);
    const matchedNext = MILESTONE_TIERS.find((m) => current < m.target);

    if (matchedNext) {
      const idx = MILESTONE_TIERS.findIndex((m) => m.target === matchedNext.target);
      const prevTarget = idx > 0 ? MILESTONE_TIERS[idx - 1].target : 0;
      const span = Math.max(1, matchedNext.target - prevTarget);
      const overallPct = Math.min(100, Math.round((current / matchedNext.target) * 100));
      const segmentPct = Math.min(100, Math.round(((current - prevTarget) / span) * 100));

      return {
        current,
        prevTarget,
        nextTarget: matchedNext.target,
        title: matchedNext.title,
        badge: matchedNext.badge,
        remaining: Math.max(0, matchedNext.target - current),
        overallPct,
        segmentPct,
        estimatedReward: matchedNext.target * planInfo.directCommission,
      };
    }

    // Beyond 50 referrals: step every +50
    const nextTarget = Math.floor(current / 50) * 50 + 50;
    const prevTarget = nextTarget - 50;
    const overallPct = Math.min(100, Math.round((current / nextTarget) * 100));

    return {
      current,
      prevTarget,
      nextTarget,
      title: `लीजेंड क्लब (${nextTarget} रेफ़रल)`,
      badge: '🌟 लीजेंड टियर',
      remaining: Math.max(0, nextTarget - current),
      overallPct,
      segmentPct: Math.min(100, Math.round(((current - prevTarget) / 50) * 100)),
      estimatedReward: nextTarget * planInfo.directCommission,
    };
  }, [directReferralsCount, planInfo.directCommission]);

  const filteredLogs = useMemo(() => {
    if (logFilter === 'all') return shareLogs;
    if (logFilter === 'social') {
      return shareLogs.filter((l) =>
        ['WhatsApp', 'Telegram', 'Facebook', 'X (Twitter)', 'Other App', 'SMS'].includes(l.platform)
      );
    }
    return shareLogs.filter((l) => l.platform === logFilter);
  }, [shareLogs, logFilter]);

  const handleManualLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactInput.trim()) return;
    setSubmittingLog(true);
    try {
      await onRecordShare({
        platform: selectedPlatform,
        targetContact: contactInput.trim(),
        templateUsed: 'Manual Outreach Tracker',
      });
      setContactInput('');
    } finally {
      setSubmittingLog(false);
    }
  };

  const whatsappCount = shareLogs.filter((l) => l.platform === 'WhatsApp').length;
  const linkCopyCount = shareLogs.filter(
    (l) => l.platform === 'Copy Link' || l.platform === 'Copy ID'
  ).length;

  return (
    <section
      aria-label="Referral Overview"
      className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      {/* Top Referral Hero & Milestone Progress Banner */}
      <div className="p-5 sm:p-6 bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white space-y-5 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

        {/* Section Title + Quick Counters */}
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#ffe11b]/15 border border-[#ffe11b]/40 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#ffe11b]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black tracking-tight">
                  रेफ़रल ओवरव्यू (Referral Overview)
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase">
                  FME ID: {user.userId}
                </span>
              </div>
              <p className="text-xs text-blue-200/90 mt-0.5">
                ₹{planInfo.price} प्लान शेयर पर प्रति सक्रिय सदस्य <strong className="text-[#ffe11b]">₹{planInfo.directCommission}</strong> डायरेक्ट पेआउट व 3-लेवल आय
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-300" />
              <span className="text-blue-200">डायरेक्ट:</span>
              <span className="font-mono font-black text-white tabular-nums">
                {directReferralsCount}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-emerald-300" />
              <span className="text-blue-200">कुल शेयर:</span>
              <span className="font-mono font-black text-white tabular-nums">
                {shareLogs.length}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenSocialShare}
              className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-[#ffe11b] to-yellow-400 hover:from-yellow-300 hover:to-yellow-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>सोशल शेयर सूट</span>
            </button>
          </div>
        </div>

        {/* 🎯 NEXT REWARD MILESTONE PROGRESS BAR */}
        <div className="relative p-4 sm:p-5 rounded-2xl bg-white/8 backdrop-blur-xs border border-white/15 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4 text-amber-300" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                    अगला रिवॉर्ड माइलस्टोन (Next Milestone)
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                    {milestoneInfo.badge}
                  </span>
                </div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {milestoneInfo.title} — लक्ष्य: {milestoneInfo.nextTarget} डायरेक्ट रेफ़रल्स (अनुमानित कमाई ₹{milestoneInfo.estimatedReward.toLocaleString()})
                </div>
              </div>
            </div>

            <div className="flex items-baseline gap-1.5 sm:text-right shrink-0">
              <span className="text-xl sm:text-2xl font-black font-mono text-[#ffe11b] tabular-nums">
                {milestoneInfo.current} / {milestoneInfo.nextTarget}
              </span>
              <span className="text-xs font-bold text-blue-200 tabular-nums">
                ({milestoneInfo.overallPct}%)
              </span>
            </div>
          </div>

          {/* Progress Track */}
          <div className="space-y-2">
            <div
              role="progressbar"
              aria-label="Referral milestone progress"
              aria-valuemin={0}
              aria-valuemax={milestoneInfo.nextTarget}
              aria-valuenow={milestoneInfo.current}
              className="w-full h-3.5 rounded-full bg-slate-950/75 border border-white/15 overflow-hidden p-0.5"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-[#ffe11b] transition-all duration-500 ease-out shadow-[0_0_12px_rgba(255,225,27,0.45)]"
                style={{ width: `${Math.max(milestoneInfo.overallPct, milestoneInfo.current > 0 ? 6 : 2)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="text-blue-100 flex items-center gap-1.5 font-semibold">
                <Target className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>
                  {milestoneInfo.remaining === 0
                    ? 'बधाई हो! आप इस माइलस्टोन पर पहुंच चुके हैं।'
                    : `अगले रिवॉर्ड माइलस्टोन तक पहुंचने के लिए केवल ${milestoneInfo.remaining} और रेफ़रल बाकी हैं!`}
                </span>
              </span>
              <span className="font-mono text-blue-200 tabular-nums">
                कुल नेटवर्क टीम: {totalTeamCount} सदस्य
              </span>
            </div>
          </div>

          {/* Milestone Checkpoints Strip */}
          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {MILESTONE_TIERS.map((tier) => {
              const reached = milestoneInfo.current >= tier.target;
              const isCurrentGoal = !reached && milestoneInfo.nextTarget === tier.target;
              return (
                <div
                  key={tier.target}
                  className={`px-2 py-1.5 rounded-xl border text-center transition-all ${
                    reached
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : isCurrentGoal
                      ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
                      : 'bg-black/25 border-white/10 text-slate-400'
                  }`}
                >
                  <div className="text-[11px] font-black font-mono flex items-center justify-center gap-1 tabular-nums">
                    {reached && <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />}
                    <span>{tier.target}</span>
                  </div>
                  <div className="text-[9px] truncate opacity-85">रेफ़रल</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Direct Referral Link & Action Strip */}
        <div className="relative flex flex-col lg:flex-row gap-2.5">
          <div className="flex-1 flex items-center gap-2 p-3 rounded-2xl bg-black/40 border border-blue-500/40 text-xs font-mono select-all truncate">
            <span className="text-yellow-400 font-bold select-none shrink-0">लिंक:</span>
            <span className="truncate">{referralLink}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCopyLink}
              className={`py-2.5 px-3.5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all duration-200 active:scale-95 shadow-sm ${
                copiedLink
                  ? 'bg-yellow-300 text-slate-950 ring-2 ring-white/50'
                  : 'bg-white text-slate-950 hover:bg-slate-100'
              }`}
            >
              {copiedLink ? (
                <CheckCheck className="w-4 h-4 text-emerald-800" />
              ) : (
                <Copy className="w-4 h-4 text-slate-900" />
              )}
              <span>{copiedLink ? 'लिंक कॉपी हुआ ✓' : 'Copy Referral Link'}</span>
            </button>

            <button
              type="button"
              onClick={onShareWhatsApp}
              className="py-2.5 px-3.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5b] active:scale-95 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer transition-all duration-200 shadow-sm"
              title="सीधे WhatsApp पर प्री-फिल्ड संदेश के साथ शेयर करें"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp डायरेक्ट शेयर</span>
            </button>

            <button
              type="button"
              onClick={onOpenPersonalQr}
              className="py-2.5 px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer transition-all duration-200 shadow-sm"
              title="अपना पर्सनल स्कैन करने योग्य QR कोड व प्रिंट पोस्टर बनाएं"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Generate Personal QR</span>
            </button>

            {onOpenSponsorJoin && (
              <button
                type="button"
                onClick={onOpenSponsorJoin}
                className="py-2.5 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 active:scale-95 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer transition-all duration-200"
                title="अपनी स्पॉन्सर ID से किसी नए सदस्य को जोड़ें"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#ffe11b]" />
                <span>+ नया मेंबर जोड़ें</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 📋 SHARE LOG SECTION WITHIN REFERRAL OVERVIEW */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                शेयर लॉग (Share Log — प्रमोशन ट्रैकर)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                आपने अपना रेफ़रल लिंक किन प्लेटफॉर्म्स या कॉन्टैक्ट्स के साथ शेयर किया है, उसका पूरा रिकॉर्ड
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 tabular-nums">
              WhatsApp: {whatsappCount}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 tabular-nums">
              लिंक कॉपी: {linkCopyCount}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
              कुल प्रविष्टियाँ: {shareLogs.length}
            </span>
          </div>
        </div>

        {/* Manual Contact / Outreach Quick Log Form */}
        <form
          onSubmit={handleManualLogSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800"
        >
          <select
            aria-label="Share platform"
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value as ShareLogPlatform)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {MANUAL_PLATFORMS.map((plat) => (
              <option key={plat} value={plat}>
                {plat}
              </option>
            ))}
          </select>

          <input
            type="text"
            maxLength={80}
            value={contactInput}
            onChange={(e) => setContactInput(e.target.value)}
            placeholder="कॉन्टैक्ट नाम / ग्रुप लिखें (उदा. सुरेश वर्मा जी या टेलीग्राम जॉब ग्रुप)..."
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            disabled={submittingLog || !contactInput.trim()}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{submittingLog ? 'सेव हो रहा है...' : 'लॉग में जोड़ें'}</span>
          </button>
        </form>

        {/* Filter Chips */}
        {shareLogs.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            {[
              { id: 'all', label: `सभी (${shareLogs.length})` },
              { id: 'WhatsApp', label: 'WhatsApp' },
              { id: 'Telegram', label: 'Telegram' },
              { id: 'Copy Link', label: 'लिंक कॉपी' },
              { id: 'Direct Contact', label: 'डायरेक्ट कॉन्टैक्ट' },
              { id: 'social', label: 'सभी सोशल ऐप्स' },
            ].map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setLogFilter(chip.id)}
                className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  logFilter === chip.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        {/* Share Log Entries */}
        {filteredLogs.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2 bg-slate-50/60 dark:bg-slate-950/30">
            <Share2 className="w-7 h-7 mx-auto text-slate-400" />
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
              {shareLogs.length === 0
                ? 'अभी तक कोई शेयर गतिविधि दर्ज नहीं हुई है।'
                : 'इस फ़िल्टर में कोई शेयर लॉग नहीं मिला।'}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              ऊपर दिए गए <strong>Copy Referral Link</strong> या <strong>WhatsApp डायरेक्ट शेयर</strong> बटन पर क्लिक करते ही, या नीचे कॉन्टैक्ट का नाम जोड़ने पर आपका प्रमोशन इतिहास यहाँ स्वतः सेव हो जाएगा।
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filteredLogs.map((entry) => {
              const badge = getPlatformBadge(entry.platform);
              const dateLabel = new Date(entry.createdAt).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-black shrink-0 ${badge.bg}`}
                    >
                      {badge.icon}
                      <span>{entry.platform}</span>
                    </span>

                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {entry.targetContact || `${entry.platform} के माध्यम से रेफ़रल लिंक शेयर`}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-2 truncate">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{dateLabel}</span>
                        </span>
                        {entry.templateUsed && (
                          <span className="hidden sm:inline text-slate-400">
                            · {entry.templateUsed}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteShareLog(entry.id)}
                    aria-label="Delete share log entry"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                    title="यह लॉग हटाएं"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
