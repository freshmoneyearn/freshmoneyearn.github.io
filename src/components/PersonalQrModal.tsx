import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  QrCode,
  Download,
  Printer,
  Copy,
  CheckCheck,
  Sparkles,
  Share2,
  Palette,
  Smartphone,
} from 'lucide-react';
import { ShareLogPlatform, UserProfile } from '../types';
import { useToast } from './Toast';
import { copyToClipboard } from '../utils/urlHelpers';
import { PLANS } from '../data/plans';

interface PersonalQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  referralLink: string;
  onShareRecorded?: (entry: {
    platform: ShareLogPlatform;
    targetContact?: string;
    templateUsed?: string;
  }) => void;
}

type QrStyleId = 'classic' | 'sapphire' | 'emerald' | 'imperial_gold';

interface QrStylePreset {
  id: QrStyleId;
  label: string;
  qrDark: string;
  qrLight: string;
  cardBg: string;
  cardBorder: string;
  headerBg: string;
  headerText: string;
  accentText: string;
  posterAccentHex: string;
  posterBgHex: string;
  posterTextHex: string;
}

const QR_STYLES: Record<QrStyleId, QrStylePreset> = {
  classic: {
    id: 'classic',
    label: 'क्लासिक प्रिंट (Black & White)',
    qrDark: '#0f172a',
    qrLight: '#ffffff',
    cardBg: 'bg-white text-slate-950',
    cardBorder: 'border-slate-900',
    headerBg: 'bg-slate-900 text-white',
    headerText: 'text-white',
    accentText: 'text-emerald-700',
    posterAccentHex: '#047857',
    posterBgHex: '#ffffff',
    posterTextHex: '#0f172a',
  },
  sapphire: {
    id: 'sapphire',
    label: 'रॉयल सफायर ब्लू',
    qrDark: '#0f2966',
    qrLight: '#ffffff',
    cardBg: 'bg-gradient-to-b from-blue-50 to-white text-slate-950',
    cardBorder: 'border-blue-800',
    headerBg: 'bg-[#1d5ec4] text-white',
    headerText: 'text-white',
    accentText: 'text-blue-800',
    posterAccentHex: '#1d4ed8',
    posterBgHex: '#eff6ff',
    posterTextHex: '#0f172a',
  },
  emerald: {
    id: 'emerald',
    label: 'एमराल्ड सक्सेस ग्रीन',
    qrDark: '#064e3b',
    qrLight: '#ffffff',
    cardBg: 'bg-gradient-to-b from-emerald-50 to-white text-slate-950',
    cardBorder: 'border-emerald-700',
    headerBg: 'bg-emerald-700 text-white',
    headerText: 'text-white',
    accentText: 'text-emerald-800',
    posterAccentHex: '#047857',
    posterBgHex: '#ecfdf5',
    posterTextHex: '#064e3b',
  },
  imperial_gold: {
    id: 'imperial_gold',
    label: 'इम्पीरियल गोल्ड (VIP)',
    qrDark: '#1c1917',
    qrLight: '#ffffff',
    cardBg: 'bg-gradient-to-b from-stone-950 via-slate-900 to-stone-950 text-white',
    cardBorder: 'border-amber-400',
    headerBg: 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950',
    headerText: 'text-slate-950',
    accentText: 'text-amber-300',
    posterAccentHex: '#f59e0b',
    posterBgHex: '#0c0a09',
    posterTextHex: '#ffffff',
  },
};

export const PersonalQrModal: React.FC<PersonalQrModalProps> = ({
  isOpen,
  onClose,
  user,
  referralLink,
  onShareRecorded,
}) => {
  const { showToast } = useToast();
  const [selectedStyle, setSelectedStyle] = useState<QrStyleId>('classic');
  const [headline, setHeadline] = useState<string>(
    user.cardCustomization?.promoHeadline || 'स्कैन करें और मेरी टीम में जुड़ें!'
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [generatingPoster, setGeneratingPoster] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const preset = QR_STYLES[selectedStyle];
  const planInfo = PLANS.find((p) => p.id === user.plan) || PLANS[0];

  // Generate razor-sharp local QR code whenever modal opens, style changes, or link changes
  useEffect(() => {
    if (!isOpen || !referralLink) return;
    let cancelled = false;

    QRCode.toDataURL(referralLink, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 640,
      color: {
        dark: preset.qrDark,
        light: preset.qrLight,
      },
    })
      .then((url) => {
        if (!cancelled) {
          setQrDataUrl(url);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setQrDataUrl('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, referralLink, preset.qrDark, preset.qrLight]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    await copyToClipboard(referralLink);
    setCopiedLink(true);
    onShareRecorded?.({
      platform: 'Copy Link',
      targetContact: 'Personal QR मॉडल से लिंक कॉपी',
      templateUsed: 'Personal QR Link',
    });
    showToast('रेफ़रल लिंक कॉपी हुआ!', referralLink, 'success');
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleDownloadRawQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `FME-QR-${user.userId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onShareRecorded?.({
      platform: 'Other App',
      targetContact: 'Personal QR PNG डाउनलोड (स्क्रीन/प्रिंट)',
      templateUsed: preset.label,
    });
    showToast('QR इमेज डाउनलोड हुई!', `FME-QR-${user.userId}.png सेव हो गई।`, 'success');
  };

  const handleDownloadPrintablePoster = async () => {
    if (!qrDataUrl) return;
    setGeneratingPoster(true);
    try {
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1140;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = preset.posterBgHex;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Border frame
      ctx.strokeStyle = preset.posterAccentHex;
      ctx.lineWidth = 14;
      ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

      // Top Header Banner
      ctx.fillStyle = preset.posterAccentHex;
      ctx.fillRect(20, 20, canvas.width - 40, 140);

      ctx.fillStyle = selectedStyle === 'imperial_gold' ? '#0f172a' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText('FRESH MONEY EARN (FME)', canvas.width / 2, 85);
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('OFFICIAL REFERRAL & DIRECT JOINING PASS', canvas.width / 2, 128);

      // Member Headline
      ctx.fillStyle = preset.posterTextHex;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(headline.slice(0, 44), canvas.width / 2, 235);

      ctx.font = '600 24px sans-serif';
      ctx.globalAlpha = 0.8;
      ctx.fillText(`सदस्य: ${user.name}  |  FME ID: ${user.userId}`, canvas.width / 2, 282);
      ctx.globalAlpha = 1;

      // White QR backing card
      const qrSize = 480;
      const qrX = (canvas.width - qrSize) / 2;
      const qrY = 325;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48);
      ctx.strokeStyle = preset.posterAccentHex;
      ctx.lineWidth = 4;
      ctx.strokeRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48);

      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('QR image draw failed'));
        img.src = qrDataUrl;
      });
      ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

      // Footer Details
      ctx.fillStyle = preset.posterTextHex;
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('मोबाइल कैमरे से QR स्कैन करके अभी रजिस्टर करें', canvas.width / 2, 895);

      ctx.fillStyle = preset.posterAccentHex;
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`SPONSOR CODE: ${user.userId}  ·  ₹${planInfo.price} PLAN`, canvas.width / 2, 950);

      ctx.fillStyle = preset.posterTextHex;
      ctx.globalAlpha = 0.72;
      ctx.font = '18px monospace';
      ctx.fillText(referralLink.slice(0, 68), canvas.width / 2, 1010);
      ctx.globalAlpha = 1;

      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('₹100 → ₹65 | ₹500 → ₹365 | ₹1000 → ₹765 तुरंत डायरेक्ट पेआउट', canvas.width / 2, 1065);

      const compositeUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = compositeUrl;
      link.download = `FME-Print-Flyer-${user.userId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      onShareRecorded?.({
        platform: 'Direct Contact',
        targetContact: 'प्रिंटेबल QR पोस्टर PNG डाउनलोड',
        templateUsed: preset.label,
      });
      showToast(
        'प्रिंटेबल QR पोस्टर तैयार है!',
        'यह हाई-रिज़ॉल्यूशन पोस्टर प्रिंट करने या स्क्रीन पर दिखाने के लिए सेव हो गया।',
        'success'
      );
    } finally {
      setGeneratingPoster(false);
    }
  };

  const handlePrintPoster = () => {
    document.body.classList.add('fme-printing-qr');
    onShareRecorded?.({
      platform: 'Direct Contact',
      targetContact: 'प्रिंटर / PDF के लिए Personal QR प्रिंट',
      templateUsed: preset.label,
    });
    window.print();
    setTimeout(() => {
      document.body.classList.remove('fme-printing-qr');
    }, 500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#ffe11b]/20 border border-[#ffe11b]/40 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5 text-[#ffe11b]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">
                पर्सनल रेफ़रल QR जनरेटर (Personal QR Studio)
              </h2>
              <p className="text-[11px] text-blue-200">
                स्क्रीन-टू-स्क्रीन स्कैनिंग व प्रिंटेड पोस्टर/कार्ड के लिए हाई-कॉन्ट्रास्ट QR कोड
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-slate-900 dark:text-slate-100">
          {/* Style & Headline Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-blue-600" />
                <span>QR कार्ड कलर थीम चुनें</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {Object.values(QR_STYLES).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStyle(st.id)}
                    className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold text-left truncate cursor-pointer transition-all ${
                      selectedStyle === st.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 ring-1 ring-blue-500'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="fme-qr-headline-input"
                className="text-[11px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>प्रिंटेड फ्लायर हेडलाइन (Custom Tagline)</span>
              </label>
              <input
                id="fme-qr-headline-input"
                type="text"
                maxLength={65}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="स्कैन करें और मेरी टीम में जुड़ें!"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Smartphone className="w-3 h-3" />
                <span>सीधे किसी के भी फोन कैमरे से स्कैन करने के लिए तैयार</span>
              </p>
            </div>
          </div>

          {/* Printable & Screen-Scannable Poster Preview */}
          <div id="fme-personal-qr-print-area" className="flex justify-center">
            <div
              className={`w-full max-w-sm rounded-3xl border-2 overflow-hidden shadow-xl ${preset.cardBg} ${preset.cardBorder}`}
            >
              {/* Brand Top Bar */}
              <div className={`px-4 py-3 text-center ${preset.headerBg}`}>
                <div className={`text-xs font-black tracking-widest uppercase ${preset.headerText}`}>
                  FRESH MONEY EARN (FME)
                </div>
                <div className="text-[10px] font-semibold opacity-90">
                  SCAN TO JOIN · OFFICIAL REFERRAL QR
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col items-center text-center space-y-3.5">
                <div className="space-y-0.5">
                  <div className="text-sm font-black leading-snug">{headline}</div>
                  <div className={`text-xs font-bold ${preset.accentText}`}>
                    {user.name} · ID: <span className="font-mono">{user.userId}</span>
                  </div>
                </div>

                {/* High-Contrast Scannable QR Box */}
                <div className="p-3 rounded-2xl bg-white shadow-md border border-slate-200 inline-flex items-center justify-center">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`Personal Referral QR for ${user.userId}`}
                      className="w-52 h-52 sm:w-56 sm:h-56 object-contain"
                    />
                  ) : (
                    <div className="w-52 h-52 flex items-center justify-center text-xs text-slate-400">
                      QR कोड तैयार हो रहा है...
                    </div>
                  )}
                </div>

                <div className="w-full space-y-1.5 pt-1">
                  <div className={`text-[11px] font-black uppercase tracking-wide ${preset.accentText}`}>
                    ₹100 → ₹65 | ₹500 → ₹365 | ₹1000 → ₹765 पेआउट
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/10 text-[10px] font-mono break-all select-all">
                    {referralLink}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Download / Print / Copy Action Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <button
              type="button"
              disabled={!qrDataUrl || generatingPoster}
              onClick={handleDownloadPrintablePoster}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{generatingPoster ? 'बन रहा है...' : 'QR पोस्टर PNG'}</span>
            </button>

            <button
              type="button"
              disabled={!qrDataUrl}
              onClick={handleDownloadRawQr}
              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
            >
              <QrCode className="w-4 h-4 shrink-0" />
              <span>सिर्फ QR PNG</span>
            </button>

            <button
              type="button"
              onClick={handlePrintPoster}
              className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>प्रिंट / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              {copiedLink ? <CheckCheck className="w-4 h-4 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
              <span>{copiedLink ? 'कॉपी हुआ ✓' : 'लिंक कॉपी'}</span>
            </button>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      </div>
    </div>
  );
};
