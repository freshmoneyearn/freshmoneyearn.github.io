import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Move,
  Check,
  Camera,
  RefreshCw,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { UserProfile } from '../types';
import { updateUserProfile } from '../services/fmeService';
import { useToast } from './Toast';

interface ProfilePhotoEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onPhotoSaved: (updatedUser: UserProfile) => void;
}

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=320&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=320&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=320&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=320&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=320&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=320&q=80',
];

export const ProfilePhotoEditorModal: React.FC<ProfilePhotoEditorModalProps> = ({
  isOpen,
  onClose,
  user,
  onPhotoSaved,
}) => {
  const { showToast } = useToast();
  const [imageSrc, setImageSrc] = useState<string>(user.profilePic || AVATAR_PRESETS[0]);
  const [zoom, setZoom] = useState<number>(1);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const [shapePreview, setShapePreview] = useState<'circle' | 'rounded'>('circle');
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasCustomTransform, setHasCustomTransform] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; startOffX: number; startOffY: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (isOpen) {
      setImageSrc(user.profilePic || AVATAR_PRESETS[0]);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
      setRotation(0);
      setHasCustomTransform(false);
    }
  }, [isOpen, user.profilePic]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('गलत फाइल प्रकार', 'कृपया केवल फोटो (JPG, PNG, WEBP) चुनें।', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      if (result) {
        setImageSrc(result);
        setZoom(1);
        setOffsetX(0);
        setOffsetY(0);
        setRotation(0);
        setHasCustomTransform(true);
      }
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = '';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startOffX: offsetX,
      startOffY: offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffsetX(Math.max(-140, Math.min(140, Math.round(dragStartRef.current.startOffX + dx))));
    setOffsetY(Math.max(-140, Math.min(140, Math.round(dragStartRef.current.startOffY + dy))));
    setHasCustomTransform(true);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleResetAdjustments = () => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setRotation(0);
    setHasCustomTransform(false);
  };

  const renderCroppedImageDataUrl = (): Promise<string> => {
    return new Promise((resolve, reject) => {
      // If user chose an untouched remote preset without cropping/rotating/moving, keep it directly
      if (!hasCustomTransform && !imageSrc.startsWith('data:')) {
        resolve(imageSrc);
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const size = 320;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(imageSrc);
            return;
          }

          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, size, size);

          // Scale factor relative to our 220px interactive viewport
          const viewportSize = 220;
          const scaleToCanvas = size / viewportSize;

          const baseCoverScale = Math.max(size / img.width, size / img.height);
          const drawW = img.width * baseCoverScale * zoom;
          const drawH = img.height * baseCoverScale * zoom;

          ctx.save();
          ctx.translate(
            size / 2 + offsetX * scaleToCanvas,
            size / 2 + offsetY * scaleToCanvas
          );
          ctx.rotate((rotation * Math.PI) / 180);
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();

          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          // Cross-origin fallback if remote image blocks canvas export
          resolve(imageSrc);
        }
      };
      img.onerror = () => reject(new Error('फोटो प्रोसेस नहीं हो सकी।'));
      img.src = imageSrc;
    });
  };

  const handleSavePhoto = async () => {
    setSaving(true);
    try {
      const finalPhotoUrl = await renderCroppedImageDataUrl();
      const updated = await updateUserProfile(user.userId, { profilePic: finalPhotoUrl });
      if (updated) {
        onPhotoSaved(updated);
        showToast(
          'प्रोफाइल फोटो सेव हो गई ✓',
          'आपकी एडजस्ट की गई प्रोफाइल फोटो सफलतापूर्वक अपडेट हो गई है।',
          'success'
        );
        onClose();
      } else {
        showToast('अपडेट विफल', 'प्रोफाइल फोटो सेव करने में समस्या आई।', 'error');
      }
    } catch (err: any) {
      showToast('त्रुटि', err?.message || 'फोटो सेव करने में त्रुटि हुई।', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="प्रोफाइल फोटो जोड़ें और एडजस्ट करें"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border-2 border-emerald-400/70 dark:border-emerald-700 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col text-slate-900 dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-black leading-tight">
                प्रोफाइल फोटो जोड़ें / एडजस्ट करें
              </h3>
              <p className="text-[11px] text-emerald-100">
                फोटो अपलोड करें, ज़ूम (Zoom), मूव (Pan) व रोटेट करके सेट करें
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Interactive Crop & Adjust Stage */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center justify-between w-full text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <Move className="w-3.5 h-3.5 text-emerald-600" />
                <span>फोटो को खींचकर (Drag) एडजस्ट करें</span>
              </span>
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setShapePreview('circle')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-black cursor-pointer ${
                    shapePreview === 'circle'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  गोल फ्रेम
                </button>
                <button
                  type="button"
                  onClick={() => setShapePreview('rounded')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-black cursor-pointer ${
                    shapePreview === 'rounded'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  स्क्वायर
                </button>
              </div>
            </div>

            {/* Viewport */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`relative w-[220px] h-[220px] overflow-hidden bg-slate-900 border-4 border-emerald-500 shadow-xl select-none touch-none ${
                shapePreview === 'circle' ? 'rounded-full' : 'rounded-3xl'
              } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            >
              <img
                ref={previewImgRef}
                src={imageSrc}
                alt="Profile Adjust Preview"
                draggable={false}
                className="w-full h-full object-cover pointer-events-none select-none"
                style={{
                  transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom}) rotate(${rotation}deg)`,
                  transformOrigin: 'center center',
                }}
              />
              {/* Subtle Crosshair Grid */}
              <div className="absolute inset-0 pointer-events-none border border-white/25 rounded-inherit" />
            </div>

            {/* Upload from Device + Rotate + Reset Toolbar */}
            <div className="flex flex-wrap items-center justify-center gap-2 w-full">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-[#2874f0] hover:bg-blue-600 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 transition-all"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>नई फोटो अपलोड करें</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRotation((prev) => (prev + 90) % 360);
                  setHasCustomTransform(true);
                }}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCw className="w-3.5 h-3.5 text-amber-500" />
                <span>रोटेट ({rotation}°)</span>
              </button>

              <button
                type="button"
                onClick={handleResetAdjustments}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>रीसेट</span>
              </button>
            </div>
          </div>

          {/* Precision Sliders: Zoom, Horizontal (X), Vertical (Y) */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
            {/* Zoom Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between font-bold text-slate-700 dark:text-slate-200">
                <span className="flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5 text-emerald-600" />
                  <span>ज़ूम (Zoom): {zoom.toFixed(2)}x</span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))));
                      setHasCustomTransform(true);
                    }}
                    className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 cursor-pointer"
                    aria-label="Zoom Out"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))));
                      setHasCustomTransform(true);
                    }}
                    className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 cursor-pointer"
                    aria-label="Zoom In"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min="0.8"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(e) => {
                  setZoom(Number(e.target.value));
                  setHasCustomTransform(true);
                }}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            {/* X / Y Fine Adjust */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-0.5">
                  <span>बाएँ / दाएँ (X)</span>
                  <span className="font-mono">{offsetX}px</span>
                </div>
                <input
                  type="range"
                  min="-120"
                  max="120"
                  step="2"
                  value={offsetX}
                  onChange={(e) => {
                    setOffsetX(Number(e.target.value));
                    setHasCustomTransform(true);
                  }}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-0.5">
                  <span>ऊपर / नीचे (Y)</span>
                  <span className="font-mono">{offsetY}px</span>
                </div>
                <input
                  type="range"
                  min="-120"
                  max="120"
                  step="2"
                  value={offsetY}
                  onChange={(e) => {
                    setOffsetY(Number(e.target.value));
                    setHasCustomTransform(true);
                  }}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Quick Ready-to-Use Avatar Presets */}
          <div>
            <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
              <span>या तैयार अवतार (Quick Avatars) चुनें:</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {AVATAR_PRESETS.map((av, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setImageSrc(av);
                    setZoom(1);
                    setOffsetX(0);
                    setOffsetY(0);
                    setRotation(0);
                    setHasCustomTransform(false);
                  }}
                  className={`relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                    imageSrc === av
                      ? 'border-emerald-500 ring-2 ring-emerald-400/40 scale-105'
                      : 'border-slate-200 dark:border-slate-700 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={av} alt={`Avatar ${idx + 1}`} className="w-11 h-11 object-cover" />
                  {imageSrc === av && (
                    <span className="absolute inset-0 bg-emerald-600/25 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white drop-shadow" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Save Bar */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-1/3 py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            रद्द करें
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSavePhoto}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50 active:scale-98"
          >
            <Sparkles className="w-4 h-4 text-yellow-300" />
            <span>{saving ? 'सेव हो रहा है...' : 'फोटो सेव व अपडेट करें'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
