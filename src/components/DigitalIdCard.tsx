import React, { useEffect, useState } from 'react';
import {
  Crown,
  Sparkles,
  Download,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Copy,
  CheckCheck,
  RotateCw,
  RectangleHorizontal,
  RectangleVertical,
  Palette,
  Type,
  MessageSquareHeart,
  ShieldCheck,
  Camera,
  Share2,
  Save,
  Mail,
  QrCode,
  Award,
  Sliders,
} from 'lucide-react';
import {
  UserProfile,
  PlanType,
  CardCustomization,
  CardBackgroundTheme,
  CardFontStyle,
  CardOrientation,
  CardAccentTone,
} from '../types';
import { useToast } from './Toast';
import { buildCardLink, buildReferralLink, copyToClipboard } from '../utils/urlHelpers';
import { FmeLogo, getActiveLogoImage } from './FmeLogo';
import { CONTACT_EMAIL } from '../data/plans';

interface DigitalIdCardProps {
  user: UserProfile;
  isOwner?: boolean;
  onUpdatePrivacy?: (privacy: {
    isPublic: boolean;
    maskPhone: boolean;
    maskEmail: boolean;
    maskUpi: boolean;
  }) => void;
  onSelectFrame?: (frame: UserProfile['avatarFrame']) => void;
  onUpdateCustomization?: (customization: CardCustomization) => Promise<void> | void;
  onEditPhoto?: () => void;
}

type CardThemeConfig = {
  id: Exclude<CardBackgroundTheme, 'auto'>;
  label: string;
  sublabel: string;
  swatchClass: string;
  surfaceClass: string;
  borderClass: string;
  isLightSurface: boolean;
  patternStroke: string;
  magneticStripClass: string;
  chipClass: string;
  panelClass: string;
  dividerClass: string;
  mutedTextClass: string;
  primaryTextClass: string;
};

const THEME_CONFIGS: Record<Exclude<CardBackgroundTheme, 'auto'>, CardThemeConfig> = {
  imperial_gold: {
    id: 'imperial_gold',
    label: '24K इम्पीरियल गोल्ड',
    sublabel: '₹1000 रॉयल VIP लुक',
    swatchClass: 'from-amber-950 via-yellow-800 to-amber-500 border-amber-400',
    surfaceClass:
      'bg-[radial-gradient(ellipse_at_top_right,_rgba(251,191,36,0.28)_0%,_transparent_55%),linear-gradient(135deg,#0c0a09_0%,#291d05_42%,#452c07_72%,#0f172a_100%)]',
    borderClass: 'border-amber-400/75 shadow-[0_24px_60px_-15px_rgba(245,158,11,0.45)]',
    isLightSurface: false,
    patternStroke: 'rgba(251,191,36,0.16)',
    magneticStripClass: 'bg-gradient-to-r from-amber-300 via-yellow-500 to-amber-700 text-slate-950',
    chipClass: 'from-amber-200 via-yellow-400 to-amber-600 border-amber-200/80',
    panelClass: 'bg-black/45 border-amber-300/25',
    dividerClass: 'border-amber-300/20',
    mutedTextClass: 'text-amber-100/75',
    primaryTextClass: 'text-white',
  },
  titanium_platinum: {
    id: 'titanium_platinum',
    label: 'टाइटेनियम प्लेटिनम',
    sublabel: '₹500 प्रिज्म एलीट लुक',
    swatchClass: 'from-slate-900 via-slate-600 to-cyan-300 border-cyan-300',
    surfaceClass:
      'bg-[radial-gradient(ellipse_at_top_left,_rgba(103,232,249,0.22)_0%,_transparent_50%),linear-gradient(135deg,#0f172a_0%,#1e293b_45%,#334155_75%,#090d16_100%)]',
    borderClass: 'border-cyan-300/65 shadow-[0_24px_60px_-15px_rgba(34,211,238,0.35)]',
    isLightSurface: false,
    patternStroke: 'rgba(165,243,252,0.15)',
    magneticStripClass: 'bg-gradient-to-r from-slate-200 via-cyan-200 to-slate-400 text-slate-950',
    chipClass: 'from-slate-100 via-cyan-200 to-slate-400 border-white/70',
    panelClass: 'bg-slate-950/50 border-cyan-200/20',
    dividerClass: 'border-cyan-200/20',
    mutedTextClass: 'text-cyan-100/75',
    primaryTextClass: 'text-white',
  },
  sovereign_emerald: {
    id: 'sovereign_emerald',
    label: 'सॉवरेन एमराल्ड',
    sublabel: '₹100 जेड रॉयल लुक',
    swatchClass: 'from-emerald-950 via-teal-700 to-emerald-400 border-emerald-400',
    surfaceClass:
      'bg-[radial-gradient(ellipse_at_top_right,_rgba(52,211,153,0.24)_0%,_transparent_55%),linear-gradient(135deg,#022c22_0%,#064e3b_44%,#0f3d3e_78%,#020617_100%)]',
    borderClass: 'border-emerald-400/65 shadow-[0_24px_60px_-15px_rgba(16,185,129,0.4)]',
    isLightSurface: false,
    patternStroke: 'rgba(110,231,183,0.15)',
    magneticStripClass: 'bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 text-slate-950',
    chipClass: 'from-amber-200 via-emerald-200 to-amber-400 border-emerald-200/70',
    panelClass: 'bg-black/40 border-emerald-300/20',
    dividerClass: 'border-emerald-300/20',
    mutedTextClass: 'text-emerald-100/75',
    primaryTextClass: 'text-white',
  },
  crimson_velvet: {
    id: 'crimson_velvet',
    label: 'रॉयल क्रिमसन सिल्क',
    sublabel: 'प्रीमियम रोज़-गोल्ड फिनिश',
    swatchClass: 'from-rose-950 via-red-800 to-amber-300 border-rose-400',
    surfaceClass:
      'bg-[radial-gradient(ellipse_at_top_right,_rgba(251,113,133,0.22)_0%,_transparent_55%),linear-gradient(135deg,#1c060c_0%,#4c0519_45%,#6d102a_75%,#111827_100%)]',
    borderClass: 'border-rose-300/65 shadow-[0_24px_60px_-15px_rgba(244,63,94,0.38)]',
    isLightSurface: false,
    patternStroke: 'rgba(253,164,175,0.14)',
    magneticStripClass: 'bg-gradient-to-r from-rose-200 via-amber-200 to-rose-300 text-slate-950',
    chipClass: 'from-rose-200 via-amber-200 to-rose-300 border-rose-100/70',
    panelClass: 'bg-black/40 border-rose-200/20',
    dividerClass: 'border-rose-200/20',
    mutedTextClass: 'text-rose-100/80',
    primaryTextClass: 'text-white',
  },
  midnight_sapphire: {
    id: 'midnight_sapphire',
    label: 'मिडनाइट सफायर',
    sublabel: 'डीप रॉयल ब्लू डायमंड',
    swatchClass: 'from-slate-950 via-blue-800 to-sky-400 border-sky-400',
    surfaceClass:
      'bg-[radial-gradient(ellipse_at_top_left,_rgba(56,189,248,0.24)_0%,_transparent_55%),linear-gradient(135deg,#020617_0%,#0c1e4a_45%,#172554_76%,#090d16_100%)]',
    borderClass: 'border-sky-400/65 shadow-[0_24px_60px_-15px_rgba(14,165,233,0.4)]',
    isLightSurface: false,
    patternStroke: 'rgba(125,211,252,0.14)',
    magneticStripClass: 'bg-gradient-to-r from-sky-200 via-amber-200 to-blue-300 text-slate-950',
    chipClass: 'from-sky-200 via-slate-100 to-amber-200 border-sky-200/70',
    panelClass: 'bg-slate-950/50 border-sky-300/20',
    dividerClass: 'border-sky-300/20',
    mutedTextClass: 'text-sky-100/75',
    primaryTextClass: 'text-white',
  },
  champagne_pearl: {
    id: 'champagne_pearl',
    label: 'शैम्पेन डायमंड पर्ल',
    sublabel: 'सैटिन व्हाइट गोल्ड लक्ज़री',
    swatchClass: 'from-stone-200 via-amber-100 to-amber-400 border-amber-500',
    surfaceClass:
      'bg-[radial-gradient(ellipse_at_top_right,_rgba(217,119,6,0.14)_0%,_transparent_55%),linear-gradient(135deg,#faf7f0_0%,#f1e7d2_48%,#e6d5b8_100%)]',
    borderClass: 'border-amber-600/50 shadow-[0_24px_60px_-15px_rgba(180,83,9,0.28)]',
    isLightSurface: true,
    patternStroke: 'rgba(180,83,9,0.11)',
    magneticStripClass: 'bg-gradient-to-r from-slate-900 via-amber-900 to-slate-800 text-amber-200',
    chipClass: 'from-amber-400 via-yellow-200 to-amber-600 border-amber-700/40',
    panelClass: 'bg-white/75 border-amber-800/15',
    dividerClass: 'border-amber-900/15',
    mutedTextClass: 'text-slate-600',
    primaryTextClass: 'text-slate-950',
  },
};

const FONT_OPTIONS: {
  id: CardFontStyle;
  label: string;
  tag: string;
  className: string;
}[] = [
  { id: 'royal_serif', label: 'रॉयल क्राउन सेरिफ़', tag: 'Cinzel', className: 'font-royal-serif' },
  { id: 'editorial_serif', label: 'लक्ज़री एडिटोरियल', tag: 'Playfair', className: 'font-editorial-serif' },
  { id: 'modern_display', label: 'मॉडर्न जियोमेट्रिक', tag: 'Outfit', className: 'font-modern-display' },
  { id: 'classic_bold', label: 'क्लासिक हेरिटेज', tag: 'Cormorant', className: 'font-classic-bold' },
];

const ACCENT_STYLES: Record<
  CardAccentTone,
  {
    label: string;
    nameplateDark: string;
    nameplateLight: string;
    badge: string;
    accentTextDark: string;
    accentTextLight: string;
    dotColor: string;
  }
> = {
  gold: {
    label: '24K गोल्ड',
    nameplateDark: 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950',
    nameplateLight: 'bg-gradient-to-r from-amber-900 via-yellow-800 to-amber-900 text-amber-100',
    badge: 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950',
    accentTextDark: 'text-amber-300',
    accentTextLight: 'text-amber-800',
    dotColor: 'bg-amber-400',
  },
  platinum: {
    label: 'प्लेटिनम आइस',
    nameplateDark: 'bg-gradient-to-r from-slate-100 via-cyan-100 to-slate-200 text-slate-950',
    nameplateLight: 'bg-gradient-to-r from-slate-800 via-slate-700 to-slate-900 text-cyan-100',
    badge: 'bg-gradient-to-r from-cyan-300 to-slate-100 text-slate-950',
    accentTextDark: 'text-cyan-300',
    accentTextLight: 'text-sky-800',
    dotColor: 'bg-cyan-300',
  },
  emerald: {
    label: 'एमराल्ड ग्रीन',
    nameplateDark: 'bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-400 text-slate-950',
    nameplateLight: 'bg-gradient-to-r from-emerald-900 via-teal-800 to-emerald-950 text-emerald-100',
    badge: 'bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950',
    accentTextDark: 'text-emerald-300',
    accentTextLight: 'text-emerald-800',
    dotColor: 'bg-emerald-400',
  },
  rose_gold: {
    label: 'रोज़ गोल्ड',
    nameplateDark: 'bg-gradient-to-r from-rose-200 via-amber-100 to-rose-300 text-slate-950',
    nameplateLight: 'bg-gradient-to-r from-rose-900 via-amber-900 to-rose-950 text-rose-100',
    badge: 'bg-gradient-to-r from-rose-300 to-amber-200 text-slate-950',
    accentTextDark: 'text-rose-300',
    accentTextLight: 'text-rose-800',
    dotColor: 'bg-rose-300',
  },
};

const PROMO_TEMPLATES = [
  {
    headline: 'मेरे साथ रोज़गार & डिजिटल कमाई शुरू करें!',
    message:
      'QR स्कैन करें या मेरी Sponsor ID से FME जॉइन करें — ₹100 से ₹65, ₹500 से ₹365 और ₹1000 से ₹765 तुरंत डायरेक्ट इनकम पाएं!',
  },
  {
    headline: 'सक्सेस सपोर्ट सिस्टम के साथ आगे बढ़ें!',
    message:
      '100% पारदर्शी पेआउट व 3-लेवल पैसिव कमाई। आज ही मेरी टीम में शामिल हों और अपना खुद का प्रीमियम डिजिटल ID कार्ड पाएं।',
  },
  {
    headline: 'फुल टाइम या पार्ट टाइम अतिरिक्त आय का अवसर',
    message:
      'सीधे मेरे QR कोड से रजिस्टर करें, तुरंत एक्टिवेशन गाइड और लाइफटाइम टीम सपोर्ट प्राप्त करें।',
  },
];

const getDefaultThemeForPlan = (plan: PlanType): Exclude<CardBackgroundTheme, 'auto'> => {
  if (plan === '1000') return 'imperial_gold';
  if (plan === '500') return 'titanium_platinum';
  return 'sovereign_emerald';
};

const getDefaultAccentForPlan = (plan: PlanType): CardAccentTone => {
  if (plan === '1000') return 'gold';
  if (plan === '500') return 'platinum';
  return 'emerald';
};

const getDefaultFontForPlan = (plan: PlanType): CardFontStyle => {
  if (plan === '1000') return 'royal_serif';
  if (plan === '500') return 'editorial_serif';
  return 'modern_display';
};

export const DigitalIdCard: React.FC<DigitalIdCardProps> = ({
  user,
  isOwner = false,
  onUpdatePrivacy,
  onSelectFrame,
  onUpdateCustomization,
  onEditPhoto,
}) => {
  const { showToast } = useToast();
  const cardPlan: PlanType = user.plan || '100';

  const savedCustom: CardCustomization = {
    orientation: user.cardCustomization?.orientation || 'landscape',
    themePreset: user.cardCustomization?.themePreset || 'auto',
    nameFont: user.cardCustomization?.nameFont || getDefaultFontForPlan(cardPlan),
    accentTone: user.cardCustomization?.accentTone || getDefaultAccentForPlan(cardPlan),
    promoHeadline:
      user.cardCustomization?.promoHeadline || PROMO_TEMPLATES[0].headline,
    promoMessage:
      user.cardCustomization?.promoMessage || PROMO_TEMPLATES[0].message,
    showStatsBadge: user.cardCustomization?.showStatsBadge ?? true,
  };

  const [draftCustom, setDraftCustom] = useState<CardCustomization>(savedCustom);
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');
  const [viewOrientation, setViewOrientation] = useState<CardOrientation>(savedCustom.orientation);
  const [studioTab, setStudioTab] = useState<'look' | 'promo' | 'privacy'>('look');
  const [savingCustom, setSavingCustom] = useState(false);

  const [copiedId, setCopiedId] = useState(false);
  const [copiedReferral, setCopiedReferral] = useState(false);
  const [copiedCardLink, setCopiedCardLink] = useState(false);

  const [privacySettings, setPrivacySettings] = useState({
    isPublic: user.cardPrivacy?.isPublic ?? true,
    maskPhone: user.cardPrivacy?.maskPhone ?? true,
    maskEmail: user.cardPrivacy?.maskEmail ?? false,
    maskUpi: user.cardPrivacy?.maskUpi ?? false,
  });

  const [hologramLogo, setHologramLogo] = useState<string>(() => getActiveLogoImage());

  // Sync if parent user updates externally
  useEffect(() => {
    const nextCustom: CardCustomization = {
      orientation: user.cardCustomization?.orientation || 'landscape',
      themePreset: user.cardCustomization?.themePreset || 'auto',
      nameFont: user.cardCustomization?.nameFont || getDefaultFontForPlan(cardPlan),
      accentTone: user.cardCustomization?.accentTone || getDefaultAccentForPlan(cardPlan),
      promoHeadline: user.cardCustomization?.promoHeadline || PROMO_TEMPLATES[0].headline,
      promoMessage: user.cardCustomization?.promoMessage || PROMO_TEMPLATES[0].message,
      showStatsBadge: user.cardCustomization?.showStatsBadge ?? true,
    };
    setDraftCustom(nextCustom);
    setViewOrientation(nextCustom.orientation);
    setPrivacySettings({
      isPublic: user.cardPrivacy?.isPublic ?? true,
      maskPhone: user.cardPrivacy?.maskPhone ?? true,
      maskEmail: user.cardPrivacy?.maskEmail ?? false,
      maskUpi: user.cardPrivacy?.maskUpi ?? false,
    });
  }, [user.userId, user.plan, user.cardCustomization, user.cardPrivacy, cardPlan]);

  useEffect(() => {
    const updateLogo = () => setHologramLogo(getActiveLogoImage());
    window.addEventListener('fme_logo_changed', updateLogo);
    return () => window.removeEventListener('fme_logo_changed', updateLogo);
  }, []);

  const activeCustom = isOwner ? draftCustom : savedCustom;

  const resolvedThemeId: Exclude<CardBackgroundTheme, 'auto'> =
    activeCustom.themePreset === 'auto'
      ? getDefaultThemeForPlan(cardPlan)
      : activeCustom.themePreset;

  const theme = THEME_CONFIGS[resolvedThemeId] || THEME_CONFIGS.imperial_gold;
  const accent = ACCENT_STYLES[activeCustom.accentTone || getDefaultAccentForPlan(cardPlan)];
  const nameFontConfig =
    FONT_OPTIONS.find((f) => f.id === activeCustom.nameFont) || FONT_OPTIONS[0];

  const isCrown1000 = cardPlan === '1000';
  const isPlatinum500 = cardPlan === '500';

  const referralUrl = buildReferralLink(user.userId);
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(
    referralUrl
  )}`;

  const maskString = (str: string, showStart = 2, showEnd = 2) => {
    if (!str || str.length <= showStart + showEnd) return '******';
    const start = str.slice(0, showStart);
    const end = str.slice(-showEnd);
    const masked = '*'.repeat(Math.max(4, str.length - (showStart + showEnd)));
    return `${start}${masked}${end}`;
  };

  const displayPhone =
    isOwner && !privacySettings.maskPhone
      ? user.whatsapp
      : privacySettings.maskPhone
      ? maskString(user.whatsapp, 3, 2)
      : user.whatsapp;

  const displayEmail =
    isOwner && !privacySettings.maskEmail
      ? user.email
      : privacySettings.maskEmail
      ? maskString(user.email, 2, 4)
      : user.email;

  const displayUpi =
    isOwner && !privacySettings.maskUpi
      ? user.upiId
      : privacySettings.maskUpi
      ? maskString(user.upiId, 2, 3)
      : user.upiId;

  const joinedLabel = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Verified';

  const frameClass =
    user.avatarFrame === 'crown_gold' || (isCrown1000 && !user.avatarFrame)
      ? 'ring-3 ring-amber-400 ring-offset-2 ring-offset-slate-900 shadow-lg shadow-amber-500/40'
      : user.avatarFrame === 'platinum_diamond' || (isPlatinum500 && !user.avatarFrame)
      ? 'ring-3 ring-cyan-300 ring-offset-2 ring-offset-slate-900 shadow-lg shadow-cyan-400/35'
      : user.avatarFrame === 'cyber_emerald'
      ? 'ring-3 ring-emerald-400 ring-offset-2 ring-offset-slate-900 shadow-lg shadow-emerald-500/35'
      : 'ring-2 ring-slate-300 ring-offset-1 ring-offset-slate-900';

  const handleCopyUserId = async () => {
    await copyToClipboard(user.userId);
    setCopiedId(true);
    showToast('यूनिक यूजर ID कॉपी हुई!', `${user.userId} क्लिपबोर्ड में सेव हो गई।`, 'success');
    setTimeout(() => setCopiedId(false), 2200);
  };

  const handleCopyReferralLink = async () => {
    await copyToClipboard(referralUrl);
    setCopiedReferral(true);
    showToast('रेफ़रल लिंक कॉपी हुआ!', referralUrl, 'success');
    setTimeout(() => setCopiedReferral(false), 2400);
  };

  const handleCopyCardLink = async () => {
    const link = buildCardLink(user.userId);
    await copyToClipboard(link);
    setCopiedCardLink(true);
    showToast('डिजिटल ID कार्ड लिंक कॉपी हुआ!', link, 'success');
    setTimeout(() => setCopiedCardLink(false), 2400);
  };

  const handleShareWhatsApp = () => {
    const msg = `✨ *${activeCustom.promoHeadline || 'FRESH MONEY EARN (FME)'}*\n\n${
      activeCustom.promoMessage || ''
    }\n\n🪪 *Member:* ${user.name}\n🆔 *Sponsor / Unique ID:* ${
      user.userId
    }\n💎 *Plan Tier:* ₹${cardPlan} Service\n🔗 *Join Directly:* ${referralUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handlePrintCard = () => {
    window.print();
  };

  const handleTogglePrivacyField = (
    field: 'isPublic' | 'maskPhone' | 'maskEmail' | 'maskUpi'
  ) => {
    const updated = { ...privacySettings, [field]: !privacySettings[field] };
    setPrivacySettings(updated);
    if (onUpdatePrivacy) onUpdatePrivacy(updated);
    showToast('प्राइवेसी सेटिंग अपडेट हुई!', 'डिजिटल ID कार्ड सुरक्षा नियम लागू हो गए।', 'success');
  };

  const handleSaveCustomization = async (customToSave?: CardCustomization) => {
    const payload = customToSave || draftCustom;
    if (!onUpdateCustomization) return;
    setSavingCustom(true);
    try {
      await onUpdateCustomization(payload);
    } finally {
      setSavingCustom(false);
    }
  };

  const tierTitle = isCrown1000
    ? 'रॉयल क्राउन VIP'
    : isPlatinum500
    ? 'प्लेटिनम एलीट'
    : 'एमराल्ड वेरिफाइड';

  const tierSubtitle = isCrown1000
    ? '₹1000 SUPREME TIER · ₹765 DIRECT PAYOUT'
    : isPlatinum500
    ? '₹500 ELITE TIER · ₹365 DIRECT PAYOUT'
    : '₹100 STARTER TIER · ₹65 DIRECT PAYOUT';

  const isLandscape = viewOrientation === 'landscape';

  const nameplateClass = theme.isLightSurface ? accent.nameplateLight : accent.nameplateDark;
  const accentTextClass = theme.isLightSurface ? accent.accentTextLight : accent.accentTextDark;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-5">
      {/* 🎛️ INTERACTIVE TOP CONTROL BAR (Front/Back Flip · Landscape/Portrait · 1-Click Copy ID) */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xs">
        {/* Front / Back Side Toggle */}
        <div className="inline-flex rounded-xl bg-white dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setCardSide('front')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              cardSide === 'front'
                ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>फ़्रंट (User ID)</span>
          </button>
          <button
            type="button"
            onClick={() => setCardSide('back')}
            className={`px-3 py-1.5 rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              cardSide === 'back'
                ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>बैक (QR & रेफ़रल)</span>
          </button>
        </div>

        {/* Orientation Switcher + Copy ID Quick Action */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-xl bg-white dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setViewOrientation('landscape');
                if (isOwner) setDraftCustom((prev) => ({ ...prev, orientation: 'landscape' }));
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                isLandscape
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Landscape Card View"
            >
              <RectangleHorizontal className="w-3.5 h-3.5" />
              <span>लैण्डस्केप</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewOrientation('portrait');
                if (isOwner) setDraftCustom((prev) => ({ ...prev, orientation: 'portrait' }));
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                !isLandscape
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Portrait Card View"
            >
              <RectangleVertical className="w-3.5 h-3.5" />
              <span>पोर्ट्रेट</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyUserId}
            className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            title="Copy Unique FME User ID"
          >
            {copiedId ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="font-mono-tech">{copiedId ? 'कॉपी हुआ!' : user.userId}</span>
          </button>
        </div>
      </div>

      {/* 🪪 PHYSICAL LUXURY DIGITAL ID CARD STAGE */}
      <div id="fme-digital-id-print-area" className="flex justify-center">
        <div
          id="fme-digital-id-card"
          className={`relative w-full ${
            isLandscape ? 'max-w-[560px]' : 'max-w-[368px]'
          } rounded-[26px] border-2 ${theme.surfaceClass} ${theme.borderClass} ${
            theme.primaryTextClass
          } overflow-hidden transition-all duration-300 select-none`}
        >
          {/* Intricate SVG Guilloché Security Lattice Background */}
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
            preserveAspectRatio="none"
            viewBox="0 0 600 400"
          >
            <defs>
              <pattern
                id={`guilloche-${user.userId}-${resolvedThemeId}`}
                width="60"
                height="60"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="30" cy="30" r="24" fill="none" stroke={theme.patternStroke} strokeWidth="0.9" />
                <circle cx="0" cy="0" r="24" fill="none" stroke={theme.patternStroke} strokeWidth="0.9" />
                <circle cx="60" cy="0" r="24" fill="none" stroke={theme.patternStroke} strokeWidth="0.9" />
                <circle cx="0" cy="60" r="24" fill="none" stroke={theme.patternStroke} strokeWidth="0.9" />
                <circle cx="60" cy="60" r="24" fill="none" stroke={theme.patternStroke} strokeWidth="0.9" />
                <path
                  d="M0 30 Q15 10 30 30 T60 30"
                  fill="none"
                  stroke={theme.patternStroke}
                  strokeWidth="0.7"
                />
              </pattern>
            </defs>
            <rect width="600" height="400" fill={`url(#guilloche-${user.userId}-${resolvedThemeId})`} />
          </svg>

          {/* Subtle Animated Metallic Foil Sweep */}
          <div className="card-foil-sweep absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />

          {/* Distinct Tier Top Micro-Rim */}
          <div
            className={`h-1.5 w-full ${
              isCrown1000
                ? 'bg-gradient-to-r from-amber-500 via-yellow-200 to-amber-500'
                : isPlatinum500
                ? 'bg-gradient-to-r from-cyan-400 via-white to-blue-400'
                : 'bg-gradient-to-r from-emerald-500 via-teal-300 to-amber-300'
            }`}
          />

          {/* Subtle Holographic Crest Watermark */}
          <FmeLogo variant="watermark" className="opacity-10 pointer-events-none" />

          {/* 🔒 LOCKED OVERLAY WHEN PLAN IS PENDING VERIFICATION */}
          {user.planStatus !== 'active' && (
            <div className="absolute inset-0 bg-slate-950/88 backdrop-blur-[3px] z-30 flex flex-col items-center justify-center p-6 text-center text-white space-y-3">
              <div className="p-3.5 rounded-2xl bg-amber-500/20 border-2 border-amber-400 text-amber-300 animate-pulse">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-black uppercase tracking-widest text-amber-400">
                  सत्यापन प्रतीक्षारत · LOCKED DIGITAL CARD
                </div>
                <div className="text-base font-black text-white">
                  आपका प्रीमियम ID कार्ड अभी लॉक है
                </div>
                <p className="text-[11px] text-slate-300 max-w-xs leading-relaxed">
                  एडमिन द्वारा पेमेंट वेरिफाई होते ही आपका यह प्रीमियम ₹{cardPlan} डिजिटल ID कार्ड तुरंत अनलॉक हो जाएगा।
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-bold">
                <span>FME ID:</span>
                <span className="font-mono-tech font-black">{user.userId}</span>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 🪪 CARD FRONT SIDE */}
          {/* ============================================================== */}
          {cardSide === 'front' ? (
            <div className={`relative z-10 ${isLandscape ? 'p-4 sm:p-5 space-y-3.5' : 'p-5 space-y-4'}`}>
              {/* Top Luxury Header */}
              <div className={`flex items-center justify-between gap-2 pb-2.5 border-b ${theme.dividerClass}`}>
                <FmeLogo variant="id-card" />

                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm ${accent.badge}`}
                  >
                    {isCrown1000 ? (
                      <Crown className="w-3 h-3 fill-slate-950" />
                    ) : isPlatinum500 ? (
                      <Sparkles className="w-3 h-3 fill-slate-950" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3" />
                    )}
                    <span>{tierTitle}</span>
                  </span>
                  <span className={`text-[9px] font-mono-tech font-bold tracking-wider ${accentTextClass}`}>
                    ₹{cardPlan} SERVICE PASS
                  </span>
                </div>
              </div>

              {/* Main Front Content: Responsive Landscape Grid OR Vertical Portrait Stack */}
              {isLandscape ? (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  {/* Left Portrait Column (Avatar + EMV Chip + Status) */}
                  <div className="sm:col-span-4 flex sm:flex-col items-center justify-between sm:justify-center gap-3 text-center">
                    <div className="relative group">
                      <img
                        src={
                          user.profilePic ||
                          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
                        }
                        alt={user.name}
                        className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ${frameClass}`}
                      />
                      {isCrown1000 && (
                        <div className="absolute -top-2.5 -right-2 bg-amber-400 text-slate-950 p-1 rounded-full shadow-md">
                          <Crown className="w-3.5 h-3.5 fill-slate-950" />
                        </div>
                      )}
                      {isOwner && onEditPhoto && (
                        <button
                          type="button"
                          onClick={onEditPhoto}
                          className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-slate-900 text-amber-300 border border-amber-300/60 shadow-md hover:scale-110 transition-transform cursor-pointer"
                          title="प्रोफाइल फोटो बदलें"
                        >
                          <Camera className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="flex sm:flex-col items-center gap-2">
                      {/* Metallic EMV Smart Security Chip */}
                      <div
                        aria-hidden="true"
                        className={`w-10 h-7 rounded-md bg-gradient-to-br ${theme.chipClass} border shadow-inner relative overflow-hidden`}
                      >
                        <div className="absolute inset-x-0 top-1/2 h-px bg-black/25" />
                        <div className="absolute inset-y-0 left-1/3 w-px bg-black/25" />
                        <div className="absolute inset-y-0 right-1/3 w-px bg-black/25" />
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border ${
                          user.planStatus === 'active'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                            : 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                        } ${theme.isLightSurface && user.planStatus === 'active' ? '!text-emerald-800 !bg-emerald-100' : ''}`}
                      >
                        {user.planStatus === 'active' ? '● VERIFIED' : '● PENDING'}
                      </span>
                    </div>
                  </div>

                  {/* Right Details Column */}
                  <div className="sm:col-span-8 min-w-0 space-y-2.5">
                    {/* Premium Styled Card Holder Nameplate */}
                    <div className={`px-3 py-2 rounded-2xl shadow-md ${nameplateClass}`}>
                      <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest opacity-80 mb-0.5">
                        <span>{tierSubtitle}</span>
                      </div>
                      <div
                        className={`text-lg sm:text-xl font-black leading-tight truncate ${nameFontConfig.className}`}
                      >
                        {user.name}
                      </div>
                    </div>

                    {/* Unique ID + Username Row with inline Copy */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleCopyUserId}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${theme.panelClass} hover:opacity-90 transition-opacity cursor-pointer`}
                        title="यूनिक ID कॉपी करें"
                      >
                        <span className={`text-[10px] font-bold ${theme.mutedTextClass}`}>ID:</span>
                        <span className={`font-mono-tech text-xs font-black tracking-wider ${accentTextClass}`}>
                          {user.userId}
                        </span>
                        {copiedId ? (
                          <CheckCheck className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-75" />
                        )}
                      </button>

                      <span className={`text-[11px] font-mono-tech font-semibold ${theme.mutedTextClass}`}>
                        @{user.username}
                      </span>
                    </div>

                    {/* Hairline User Verification Matrix */}
                    <div className={`p-2.5 rounded-2xl border ${theme.panelClass} space-y-1.5 text-[11px] font-mono-tech`}>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                        <div className="min-w-0">
                          <div className={`text-[9px] uppercase tracking-wider ${theme.mutedTextClass}`}>
                            स्पॉन्सर ID
                          </div>
                          <div className={`font-bold truncate ${accentTextClass}`}>
                            {user.sponsorId || 'FME_ADMIN'}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className={`text-[9px] uppercase tracking-wider ${theme.mutedTextClass}`}>
                            सदस्यता तिथि
                          </div>
                          <div className="font-bold truncate">{joinedLabel}</div>
                        </div>
                        <div className="min-w-0">
                          <div className={`text-[9px] uppercase tracking-wider ${theme.mutedTextClass}`}>
                            WhatsApp
                          </div>
                          <div className="font-bold flex items-center gap-1 truncate">
                            <span className="truncate">{displayPhone}</span>
                            {privacySettings.maskPhone && <Lock className="w-2.5 h-2.5 shrink-0 opacity-75" />}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className={`text-[9px] uppercase tracking-wider ${theme.mutedTextClass}`}>
                            UPI पेआउट
                          </div>
                          <div className="font-bold truncate">{displayUpi}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* PORTRAIT FRONT LAYOUT */
                <div className="flex flex-col items-center text-center space-y-3.5">
                  <div className="relative">
                    <img
                      src={
                        user.profilePic ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=220&q=80'
                      }
                      alt={user.name}
                      className={`w-24 h-24 rounded-3xl object-cover ${frameClass}`}
                    />
                    {isCrown1000 && (
                      <div className="absolute -top-2.5 -right-2 bg-amber-400 text-slate-950 p-1.5 rounded-full shadow-md">
                        <Crown className="w-4 h-4 fill-slate-950" />
                      </div>
                    )}
                    {isOwner && onEditPhoto && (
                      <button
                        type="button"
                        onClick={onEditPhoto}
                        className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-slate-900 text-amber-300 border border-amber-300/60 shadow-md hover:scale-110 transition-transform cursor-pointer"
                        title="प्रोफाइल फोटो बदलें"
                      >
                        <Camera className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Card Holder Nameplate */}
                  <div className={`w-full px-3.5 py-2.5 rounded-2xl shadow-md ${nameplateClass}`}>
                    <div className="text-[9px] font-black uppercase tracking-widest opacity-80">
                      {tierSubtitle}
                    </div>
                    <div className={`text-xl font-black mt-0.5 truncate ${nameFontConfig.className}`}>
                      {user.name}
                    </div>
                  </div>

                  {/* Unique ID + Username */}
                  <div className="w-full flex items-center justify-between gap-2 px-1">
                    <button
                      type="button"
                      onClick={handleCopyUserId}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border ${theme.panelClass} cursor-pointer`}
                    >
                      <span className={`font-mono-tech text-xs font-black ${accentTextClass}`}>
                        {user.userId}
                      </span>
                      {copiedId ? (
                        <CheckCheck className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3 opacity-75" />
                      )}
                    </button>
                    <span className={`text-xs font-mono-tech ${theme.mutedTextClass}`}>@{user.username}</span>
                  </div>

                  {/* User Verification Table */}
                  <div className={`w-full p-3 rounded-2xl border ${theme.panelClass} space-y-2 text-[11px] font-mono-tech text-left`}>
                    <div className={`flex justify-between items-center pb-1 border-b ${theme.dividerClass}`}>
                      <span className={theme.mutedTextClass}>स्पॉन्सर ID:</span>
                      <span className={`font-bold ${accentTextClass}`}>{user.sponsorId || 'FME_ADMIN'}</span>
                    </div>
                    <div className={`flex justify-between items-center pb-1 border-b ${theme.dividerClass}`}>
                      <span className={theme.mutedTextClass}>WhatsApp:</span>
                      <span className="font-bold flex items-center gap-1">
                        <span>{displayPhone}</span>
                        {privacySettings.maskPhone && <Lock className="w-3 h-3 opacity-75" />}
                      </span>
                    </div>
                    <div className={`flex justify-between items-center pb-1 border-b ${theme.dividerClass}`}>
                      <span className={theme.mutedTextClass}>ईमेल:</span>
                      <span className="font-bold truncate max-w-[175px]">{displayEmail}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={theme.mutedTextClass}>UPI पेआउट:</span>
                      <span className="font-bold truncate max-w-[175px]">{displayUpi}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Front Footer Band: Micro QR + Quick Flip Prompt + Seal */}
              <div className={`pt-2.5 border-t ${theme.dividerClass} flex items-center justify-between gap-2 text-[10px]`}>
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-white p-0.5 shadow-sm shrink-0">
                    <img src={qrImageUrl} alt="Referral QR" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-black uppercase tracking-wider truncate">
                      FRESH MONEY EARN · OFFICIAL ID
                    </div>
                    <button
                      type="button"
                      onClick={() => setCardSide('back')}
                      className={`inline-flex items-center gap-1 font-bold hover:underline cursor-pointer ${accentTextClass}`}
                    >
                      <RotateCw className="w-2.5 h-2.5" />
                      <span>QR & रेफ़रल के लिए कार्ड पलटें →</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <img
                    src={hologramLogo}
                    alt="Security Seal"
                    className="w-7 h-7 rounded-full object-cover border border-white/30 shadow-xs"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* ============================================================== */
            /* 🔄 CARD BACK SIDE (Platform Details · Personal QR Promo · QR · Copy ID & Link) */
            /* ============================================================== */
            <div className="relative z-10">
              {/* Metallic Magnetic Security Band */}
              <div
                className={`px-4 py-2 flex items-center justify-between text-[9px] sm:text-[10px] font-mono-tech font-black tracking-widest uppercase ${theme.magneticStripClass}`}
              >
                <span>FRESH MONEY EARN (FME)</span>
                <span>AUTH PASS · ₹{cardPlan}</span>
              </div>

              <div className={`${isLandscape ? 'p-4 sm:p-5 space-y-3' : 'p-5 space-y-3.5'}`}>
                {/* Top Back Area: Personal QR Promotion Message + Big Scannable QR */}
                <div
                  className={`flex ${
                    isLandscape ? 'flex-col sm:flex-row items-center' : 'flex-col items-center text-center'
                  } gap-3.5 p-3 rounded-2xl border ${theme.panelClass}`}
                >
                  {/* Crisp High-Contrast QR Box */}
                  <div className="shrink-0 flex flex-col items-center gap-1">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white p-2 shadow-lg border border-amber-300/60">
                      <img
                        src={qrImageUrl}
                        alt={`Referral QR for ${user.userId}`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className={`text-[9px] font-mono-tech font-black uppercase ${accentTextClass}`}>
                      SCAN TO JOIN UNDER {user.userId}
                    </span>
                  </div>

                  {/* Personal Promo Headline & Message */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[9px] font-black uppercase tracking-wider">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>मेरा पर्सनल इन्विटेशन (Personal Promo)</span>
                    </div>
                    <h4 className={`text-sm sm:text-base font-black leading-snug ${nameFontConfig.className}`}>
                      {activeCustom.promoHeadline || PROMO_TEMPLATES[0].headline}
                    </h4>
                    <p className={`text-[11px] leading-relaxed ${theme.mutedTextClass}`}>
                      {activeCustom.promoMessage || PROMO_TEMPLATES[0].message}
                    </p>
                  </div>
                </div>

                {/* Official Platform Details Band */}
                <div className={`p-3 rounded-2xl border ${theme.panelClass} text-[11px] space-y-1.5`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-black uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className={`w-3.5 h-3.5 ${accentTextClass}`} />
                      <span>आधिकारिक प्लेटफॉर्म विवरण (Platform Info)</span>
                    </span>
                    <span className={`font-mono-tech font-bold text-[10px] ${accentTextClass}`}>
                      100% DIRECT + 3-LEVEL PAYOUT
                    </span>
                  </div>
                  <div className={`grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px] ${theme.mutedTextClass}`}>
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3 h-3 shrink-0" />
                      <span className="truncate">सहायता: {CONTACT_EMAIL}</span>
                    </div>
                    <div className="font-mono-tech sm:text-right truncate">
                      प्लान लाभ: ₹100→₹65 | ₹500→₹365 | ₹1000→₹765
                    </div>
                  </div>
                </div>

                {/* Unique User ID & Referral Link Copy Strip right on Card Back */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${theme.panelClass}`}>
                    <div className="min-w-0">
                      <div className={`text-[9px] uppercase font-bold ${theme.mutedTextClass}`}>
                        यूनिक यूजर ID
                      </div>
                      <div className={`font-mono-tech text-xs font-black truncate ${accentTextClass}`}>
                        {user.userId}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyUserId}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-black flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedId ? <CheckCheck className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId ? 'कॉपी!' : 'कॉपी ID'}</span>
                    </button>
                  </div>

                  <div className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${theme.panelClass}`}>
                    <div className="min-w-0">
                      <div className={`text-[9px] uppercase font-bold ${theme.mutedTextClass}`}>
                        डायरेक्ट रेफ़रल लिंक
                      </div>
                      <div className="font-mono-tech text-[10px] font-semibold truncate">
                        ?ref={user.userId}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyReferralLink}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-[10px] font-black flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedReferral ? <CheckCheck className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedReferral ? 'कॉपी!' : 'लिंक कॉपी'}</span>
                    </button>
                  </div>
                </div>

                {/* Back Footer: Flip to Front + Share on WhatsApp */}
                <div className={`pt-2 border-t ${theme.dividerClass} flex flex-wrap items-center justify-between gap-2 text-[10px]`}>
                  <button
                    type="button"
                    onClick={() => setCardSide('front')}
                    className={`inline-flex items-center gap-1 font-bold hover:underline cursor-pointer ${accentTextClass}`}
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>← फ़्रंट साइड (User Details) देखें</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-600 hover:bg-green-500 text-white font-bold cursor-pointer"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>WhatsApp पर शेयर</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 🛠️ OWNER CUSTOMIZATION STUDIO & PRIVACY PANEL */}
      {isOwner && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {/* Studio Tab Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
              <Sliders className="w-4 h-4 text-amber-500" />
              <span>ID कार्ड कस्टमाइजेशन स्टूडियो (Edit & Adjust Look)</span>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setStudioTab('look')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all ${
                  studioTab === 'look'
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>लुक व फ़ॉन्ट</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioTab('promo')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all ${
                  studioTab === 'promo'
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <MessageSquareHeart className="w-3.5 h-3.5" />
                <span>QR प्रमोशन मैसेज</span>
              </button>
              <button
                type="button"
                onClick={() => setStudioTab('privacy')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all ${
                  studioTab === 'privacy'
                    ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>प्राइवेसी व प्रिंट</span>
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-5">
            {/* TAB 1: THEME, FONT, ORIENTATION, ACCENT & PHOTO */}
            {studioTab === 'look' && (
              <div className="space-y-5">
                {/* 1. Premium Background Finish Picker */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">
                      1. प्रीमियम बैकग्राउंड चुनें (Premium Metallic Finish)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftCustom((prev) => ({
                          ...prev,
                          themePreset: 'auto',
                          accentTone: getDefaultAccentForPlan(cardPlan),
                        }))
                      }
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border cursor-pointer ${
                        draftCustom.themePreset === 'auto'
                          ? 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      ✨ ऑटो प्लान थीम (₹{cardPlan})
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.values(THEME_CONFIGS).map((cfg) => {
                      const isSelected =
                        draftCustom.themePreset === cfg.id ||
                        (draftCustom.themePreset === 'auto' &&
                          getDefaultThemeForPlan(cardPlan) === cfg.id);
                      return (
                        <button
                          key={cfg.id}
                          type="button"
                          onClick={() =>
                            setDraftCustom((prev) => ({ ...prev, themePreset: cfg.id }))
                          }
                          className={`p-2 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 ring-1 ring-amber-400'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg bg-gradient-to-br border shrink-0 shadow-inner ${cfg.swatchClass}`}
                          />
                          <div className="min-w-0">
                            <div className="text-[11px] font-black text-slate-900 dark:text-white truncate">
                              {cfg.label}
                            </div>
                            <div className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
                              {cfg.sublabel}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Card Holder Name Premium Font Selector */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 dark:text-slate-200">
                    <Type className="w-3.5 h-3.5 text-blue-600" />
                    <span>2. कार्ड होल्डर नाम का प्रीमियम फ़ॉन्ट चुनें (Name Font Style)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FONT_OPTIONS.map((font) => {
                      const active = draftCustom.nameFont === font.id;
                      return (
                        <button
                          key={font.id}
                          type="button"
                          onClick={() =>
                            setDraftCustom((prev) => ({ ...prev, nameFont: font.id }))
                          }
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 ring-1 ring-blue-400'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-0.5">
                            <span className="font-bold">{font.label}</span>
                            <span className="font-mono-tech">{font.tag}</span>
                          </div>
                          <div className={`text-sm font-black text-slate-900 dark:text-white truncate ${font.className}`}>
                            {user.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Metallic Foil Accent + Orientation + Avatar Frame + Photo Button */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-2">
                    <div className="text-xs font-black text-slate-800 dark:text-slate-200">
                      3. मेटैलिक फ़ॉइल टोन (Accent Foil)
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(Object.keys(ACCENT_STYLES) as CardAccentTone[]).map((toneKey) => {
                        const tone = ACCENT_STYLES[toneKey];
                        const isSelected = draftCustom.accentTone === toneKey;
                        return (
                          <button
                            key={toneKey}
                            type="button"
                            onClick={() =>
                              setDraftCustom((prev) => ({ ...prev, accentTone: toneKey }))
                            }
                            className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-2 cursor-pointer ${
                              isSelected
                                ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-slate-900 dark:text-white'
                                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <span className={`w-3 h-3 rounded-full shrink-0 ${tone.dotColor}`} />
                            <span className="truncate">{tone.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-black text-slate-800 dark:text-slate-200">
                      4. डिफ़ॉल्ट कार्ड आकार & प्रोफाइल फोटो
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setViewOrientation('landscape');
                          setDraftCustom((prev) => ({ ...prev, orientation: 'landscape' }));
                        }}
                        className={`flex-1 py-2 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                          draftCustom.orientation === 'landscape'
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <RectangleHorizontal className="w-3.5 h-3.5" />
                        <span>लैण्डस्केप</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setViewOrientation('portrait');
                          setDraftCustom((prev) => ({ ...prev, orientation: 'portrait' }));
                        }}
                        className={`flex-1 py-2 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                          draftCustom.orientation === 'portrait'
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <RectangleVertical className="w-3.5 h-3.5" />
                        <span>पोर्ट्रेट</span>
                      </button>
                    </div>
                    {onEditPhoto && (
                      <button
                        type="button"
                        onClick={onEditPhoto}
                        className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5 text-emerald-600" />
                        <span>प्रोफाइल फोटो बदलें / क्रॉप एडजस्ट करें</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Avatar Frame Picker */}
                {onSelectFrame && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      प्रोफाइल फ़ोटो रिंग फ्रेम (Avatar Frame):
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'crown_gold', label: '👑 गोल्ड क्राउन', cls: 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300' },
                        { id: 'platinum_diamond', label: '💎 प्लेटिनम', cls: 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-900 dark:text-cyan-300' },
                        { id: 'cyber_emerald', label: '⚡ एमराल्ड', cls: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-300' },
                        { id: 'silver_classic', label: '🛡️ क्लासिक', cls: 'border-slate-400 bg-slate-100 dark:bg-slate-800' },
                      ].map((fr) => (
                        <button
                          key={fr.id}
                          type="button"
                          onClick={() => onSelectFrame(fr.id as UserProfile['avatarFrame'])}
                          className={`p-2 rounded-xl border text-center text-[11px] font-bold cursor-pointer transition-all ${
                            user.avatarFrame === fr.id
                              ? fr.cls
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {fr.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PERSONAL QR PROMOTION MESSAGE EDITOR */}
            {studioTab === 'promo' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-white">
                      कार्ड के बैक साइड पर अपना खुद का QR प्रमोशन संदेश लगाएं
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      यह हेडलाइन व संदेश कार्ड के बैक साइड पर आपके रेफ़रल QR कोड के साथ हर विज़िटर को दिखेगा।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCardSide('back')}
                    className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-black cursor-pointer"
                  >
                    बैक साइड प्रीव्यू देखें →
                  </button>
                </div>

                {/* 1-Click Persuasive Templates */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    तैयार प्रमोशन टेम्पलेट (1-क्लिक में चुनें):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PROMO_TEMPLATES.map((tpl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setDraftCustom((prev) => ({
                            ...prev,
                            promoHeadline: tpl.headline,
                            promoMessage: tpl.message,
                          }));
                          setCardSide('back');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        ✨ टेम्पलेट #{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      प्रमोशन हेडलाइन (Promo Headline)
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={draftCustom.promoHeadline || ''}
                      onChange={(e) => {
                        setDraftCustom((prev) => ({ ...prev, promoHeadline: e.target.value }));
                        if (cardSide !== 'back') setCardSide('back');
                      }}
                      placeholder="उदा. मेरे साथ रोज़गार & डिजिटल कमाई शुरू करें!"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      आपका पर्सनल QR प्रमोशन संदेश (Custom Promotion Message)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={220}
                      value={draftCustom.promoMessage || ''}
                      onChange={(e) => {
                        setDraftCustom((prev) => ({ ...prev, promoMessage: e.target.value }));
                        if (cardSide !== 'back') setCardSide('back');
                      }}
                      placeholder="अपना आकर्षक इनविटेशन मैसेज लिखें ताकि QR स्कैन करने वाला तुरंत आपकी टीम जॉइन करे..."
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: PRIVACY, COPY LINKS & PRINT */}
            {studioTab === 'privacy' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleTogglePrivacyField('isPublic')}
                    className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer ${
                      privacySettings.isPublic
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-bold">कार्ड दृश्यता:</span>
                    <span className="flex items-center gap-1 text-[11px] font-black">
                      {privacySettings.isPublic ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{privacySettings.isPublic ? 'पब्लिक' : 'प्राइवेट'}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTogglePrivacyField('maskPhone')}
                    className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer ${
                      privacySettings.maskPhone
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 text-blue-800 dark:text-blue-300'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-bold">फोन नंबर मास्क:</span>
                    <span className="flex items-center gap-1 text-[11px] font-black">
                      {privacySettings.maskPhone ? <Lock className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{privacySettings.maskPhone ? 'मास्क (ON)' : 'दिखाएं (OFF)'}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTogglePrivacyField('maskEmail')}
                    className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer ${
                      privacySettings.maskEmail
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 text-blue-800 dark:text-blue-300'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-bold">ईमेल मास्क:</span>
                    <span className="flex items-center gap-1 text-[11px] font-black">
                      {privacySettings.maskEmail ? <Lock className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{privacySettings.maskEmail ? 'मास्क (ON)' : 'दिखाएं (OFF)'}</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTogglePrivacyField('maskUpi')}
                    className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer ${
                      privacySettings.maskUpi
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 text-blue-800 dark:text-blue-300'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="font-bold">UPI ID मास्क:</span>
                    <span className="flex items-center gap-1 text-[11px] font-black">
                      {privacySettings.maskUpi ? <Lock className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{privacySettings.maskUpi ? 'मास्क (ON)' : 'दिखाएं (OFF)'}</span>
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCardLink}
                    className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedCardLink ? <CheckCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCardLink ? 'कार्ड लिंक कॉपी हुआ!' : 'पब्लिक कार्ड लिंक कॉपी'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>WhatsApp प्रमोशन शेयर</span>
                  </button>

                  <button
                    type="button"
                    disabled={user.planStatus !== 'active'}
                    onClick={handlePrintCard}
                    className={`py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 ${
                      user.planStatus === 'active'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                        : 'bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed opacity-60'
                    }`}
                  >
                    {user.planStatus === 'active' ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    <span>{user.planStatus === 'active' ? 'प्रिंट / सेव PDF' : 'लॉक है'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Save Customization Action Bar */}
            {onUpdateCustomization && studioTab !== 'privacy' && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  सेव करने पर यह डिज़ाइन व QR संदेश आपके पब्लिक कार्ड पर भी स्थायी रूप से दिखाई देगा।
                </span>
                <button
                  type="button"
                  disabled={savingCustom}
                  onClick={() => handleSaveCustomization()}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingCustom ? 'सेव हो रहा है...' : 'कार्ड डिज़ाइन सेव करें'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
