import React, { useState } from 'react';
import { Lock, ShieldCheck, KeyRound, Eye, EyeOff, AlertCircle, CheckCircle2, LogOut } from 'lucide-react';
import { UserProfile } from '../types';
import { completeMandatoryPasswordChange } from '../services/fmeService';
import { useToast } from './Toast';

interface ForcePasswordChangeModalProps {
  isOpen: boolean;
  user: UserProfile;
  onPasswordUpdated: (updatedUser: UserProfile) => void;
  onLogout: () => void;
}

export const ForcePasswordChangeModal: React.FC<ForcePasswordChangeModalProps> = ({
  isOpen,
  user,
  onPasswordUpdated,
  onLogout,
}) => {
  const { showToast } = useToast();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = newPassword.trim();
    if (trimmed.length < 6) {
      setError('सुरक्षा के लिए कम से कम 6 अक्षरों/अंकों का नया पासवर्ड बनाएं।');
      return;
    }
    if (user.password && trimmed === user.password.trim()) {
      setError('कृपया अस्थायी (पुराने) पासवर्ड से अलग एक नया निजी पासवर्ड चुनें।');
      return;
    }
    if (trimmed !== confirmPassword.trim()) {
      setError('दोनों पासवर्ड एक जैसे होने चाहिए (Confirm Password मैच नहीं हुआ)।');
      return;
    }

    setSaving(true);
    try {
      const updated = await completeMandatoryPasswordChange(user.userId, trimmed);
      if (updated) {
        showToast(
          'नया पासवर्ड सुरक्षित हो गया ✓',
          'अब आपका FME खाता पूरी तरह सुरक्षित है और केवल आप ही इसे लॉगिन कर सकते हैं।',
          'success'
        );
        onPasswordUpdated(updated);
      } else {
        setError('पासवर्ड अपडेट करने में समस्या आई। कृपया पुनः प्रयास करें।');
      }
    } catch {
      setError('सर्वर त्रुटि हुई। कृपया पुनः प्रयास करें।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="अनिवार्य सुरक्षा पासवर्ड बदलें"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border-2 border-amber-400 shadow-2xl overflow-hidden text-slate-900 dark:text-white">
        {/* Security Header */}
        <div className="px-5 py-5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs mx-auto flex items-center justify-center border border-white/30">
            <KeyRound className="w-6 h-6 text-white" />
          </div>
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950/30 text-[10px] font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-yellow-300" />
            <span>प्रथम लॉगिन सुरक्षा जांच (Mandatory)</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black leading-snug">
            अपना नया निजी पासवर्ड सेट करें
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-100 leading-relaxed font-medium">
            नमस्ते <strong>{user.name}</strong> ({user.userId})! यह खाता आपके स्पॉन्सर ({user.sponsorId}) के माध्यम से बनाया गया था। अपने वॉलेट व खाते की गोपनीयता के लिए आगे बढ़ने से पहले अपना खुद का नया पासवर्ड बदलना अनिवार्य है।
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              नया निजी पासवर्ड (New Password) *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="कम से कम 6 अक्षरों का नया पासवर्ड"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={showPass ? 'पासवर्ड छिपाएं' : 'पासवर्ड देखें'}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              पासवर्ड की पुष्टि करें (Confirm Password) *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="नया पासवर्ड दोबारा दर्ज करें"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50 active:scale-98 transition-all"
          >
            <CheckCircle2 className="w-4 h-4 text-yellow-300" />
            <span>{saving ? 'सुरक्षित किया जा रहा है...' : 'पासवर्ड बदलें व डैशबोर्ड खोलें'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>लॉगआउट करें</span>
          </button>
        </form>
      </div>
    </div>
  );
};
