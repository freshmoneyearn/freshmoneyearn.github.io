import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Users,
  CheckCircle2,
  Clock,
  ArrowDownToLine,
  Search,
  Check,
  X,
  CreditCard,
  TrendingUp,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  ArrowLeft,
  Sparkles,
  Eye,
  EyeOff,
  GitBranch,
  Phone,
  Mail,
  Send,
  MessageCircle,
  FileText,
  UserCheck,
  Lock,
  Megaphone,
  Settings,
  Edit,
  Trash2,
  Save,
  MessageSquare,
  KeyRound,
  AlertCircle,
  Award,
  Crown,
  Copy,
  Upload,
  Image as ImageIcon,
  Camera,
  Sliders,
  Receipt,
  Calendar,
  DollarSign,
  Layers,
  Activity,
  History,
  BookOpen,
} from 'lucide-react';
import {
  UserProfile,
  WithdrawalRequest,
  SystemSettings,
  PlanType,
  NotificationItem,
  ChatMessage,
  Transaction,
  HomeSliderPhoto,
  HomePopupSliderConfig,
} from '../types';
import { PLANS, OFFICIAL_UPI_ID, OFFICIAL_UPI_NAME, ADMIN_SECRET_CODE } from '../data/plans';
import {
  getAllUsers,
  activateUserPlan,
  rejectUserPlan,
  getWithdrawals,
  updateWithdrawalStatus,
  getUserDownline,
  DownlineReport,
  verifyAdminPassword,
  getSystemSettings,
  updateSystemSettings,
  adminUpdateUser,
  adminDeleteUser,
  sendBroadcastNotification,
  getNotifications,
  getChatUserList,
  getChatMessages,
  sendChatMessage,
  getAllTransactions,
  getUserTransactions,
  getUserActivityLog,
} from '../services/fmeService';
import { useToast } from './Toast';
import { FmeLogo, FME_LOGO_OPTIONS, getActiveLogoImage, setAdminActiveLogo } from './FmeLogo';
import { compressImageFile } from '../utils/imageCompressor';
import { getAppBaseUrl, copyToClipboard } from '../utils/urlHelpers';
import { HomePopupSliderModal } from './HomePopupSliderModal';

interface AdminPanelProps {
  onBackToApp: () => void;
  currentUser: UserProfile;
}

export function formatExactDateTime(isoString?: string): string {
  if (!isoString) return 'उपलब्ध नहीं';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch (e) {
    return isoString;
  }
}

export const PRESET_ADMIN_AVATARS = [
  { name: 'विकास कुमार (सुपर एडमिन VIP)', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80' },
  { name: 'राहुल शर्मा (डेमो यूजर 1)', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80' },
  { name: 'अमित वर्मा (लेवल 1)', url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80' },
  { name: 'पूजा सिंह (लेवल 1)', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80' },
  { name: 'सुरेश पटेल (लेवल 2)', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80' },
  { name: 'दीपक कुमार (लेवल 2)', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80' },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackToApp, currentUser }) => {
  const { showToast } = useToast();
  // Secret Password Gate (Strict Masked with Eye Toggle)
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem('fme_admin_unlocked') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Main Tabs (Includes Passbook, Slider Manager, Brand Logo Studio)
  const [activeTab, setActiveTab] = useState<
    | 'users'
    | 'passbook'
    | 'slider_manager'
    | 'control'
    | 'broadcast'
    | 'chat'
    | 'withdrawals'
    | 'whatsapp_page'
    | 'logo_manager'
  >('users');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  // 📊 Passbook & Referral Audit Ledger State
  const [passbookSubTab, setPassbookSubTab] = useState<'users_ledger' | 'live_stream'>('users_ledger');
  const [passbookSearch, setPassbookSearch] = useState('');
  const [passbookTypeFilter, setPassbookTypeFilter] = useState('all');
  const [selectedPassbookUser, setSelectedPassbookUser] = useState<UserProfile | null>(null);
  const [userSpecificTxns, setUserSpecificTxns] = useState<Transaction[]>([]);
  const [selectedUserDownlineTree, setSelectedUserDownlineTree] = useState<UserProfile | null>(null);

  // 🖼️ 7-Photo Home Slider Manager State
  const [sliderConfig, setSliderConfig] = useState<HomePopupSliderConfig>({
    enabled: true,
    photos: [],
    autoPlay: true,
    intervalSeconds: 3.5,
  });
  const [sliderSlotUploading, setSliderSlotUploading] = useState<number | null>(null);
  const [showSliderLivePreview, setShowSliderLivePreview] = useState(false);

  // 🔒 Change Admin Secret Password State
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState('');

  // 🔍 Registered User Inspector Modal State
  const [inspectingUser, setInspectingUser] = useState<UserProfile | null>(null);
  const [inspectingUserActivities, setInspectingUserActivities] = useState<any[]>([]);

  // Brand Logo Studio State
  const [activeLogoSrc, setActiveLogoSrc] = useState<string>(() => getActiveLogoImage());
  const [selectedPresetId, setSelectedPresetId] = useState<string>(() => {
    return localStorage.getItem('fme_selected_logo_id') || 'option1';
  });
  const [customLogoFileUrl, setCustomLogoFileUrl] = useState<string>(() => {
    return localStorage.getItem('fme_custom_uploaded_logo') || '';
  });
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoFileName, setLogoFileName] = useState('');
  const [logoFileSizeKb, setLogoFileSizeKb] = useState(0);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleUploadLogoFromPhone = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogoUploading(true);
    try {
      const result = await compressImageFile(file, 800, 0.85);
      setCustomLogoFileUrl(result.dataUrl);
      setLogoFileName(result.fileName);
      setLogoFileSizeKb(result.compressedSizeKb);
      setActiveLogoSrc(result.dataUrl);
      setAdminActiveLogo('custom', result.dataUrl);
      updateSystemSettings({ customLogoUrl: result.dataUrl, selectedLogoId: 'custom' });
      showToast(
        'लोगो अपलोड व सक्रिय हुआ! ✓',
        'आपका कस्टम लोगो पूरे प्लेटफ़ॉर्म (हेडर, ID कार्ड, पोस्टर्स) पर तुरंत लागू हो गया है।',
        'success'
      );
    } catch (err: any) {
      showToast('अपलोड विफल', err?.message || 'लोगो इमेज प्रोसेस नहीं हो सकी।', 'error');
    } finally {
      setLogoUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSelectPresetLogo = (presetId: string, name: string) => {
    setSelectedPresetId(presetId);
    setCustomLogoFileUrl('');
    setAdminActiveLogo(presetId);
    setActiveLogoSrc(getActiveLogoImage());
    updateSystemSettings({ customLogoUrl: '', selectedLogoId: presetId });
    showToast(
      'लोगो सफलतापूर्वक सेट हुआ! ✓',
      `अब पूरे सिस्टम में "${name}" सक्रिय है।`,
      'success'
    );
  };

  const handleRemoveCustomLogo = () => {
    setCustomLogoFileUrl('');
    setLogoFileName('');
    setLogoFileSizeKb(0);
    setAdminActiveLogo('option1');
    setActiveLogoSrc(getActiveLogoImage());
    updateSystemSettings({ customLogoUrl: '', selectedLogoId: 'option1' });
    showToast('कस्टम लोगो हटाया गया', 'सिस्टम अब डिफ़ॉल्ट 3D FME लोगो पर रीसेट हो गया है।', 'info');
  };

  // WhatsApp Page Builder State
  const [waPageTitle, setWaPageTitle] = useState('FRESH MONEY EARN (FME) - ऑफिशियल व्हाट्सएप कम्युनिटी');
  const [waNumber, setWaNumber] = useState('918877490845');
  const [waGroupLink, setWaGroupLink] = useState('https://chat.whatsapp.com/FmeEarningsGroupOfficial');
  const [waWelcomeMsg, setWaWelcomeMsg] = useState('नमस्ते Admin विकास कुमार, मुझे FME ₹100/₹500/₹1000 प्लान जॉइन करना है और पेमेंट विवरण चाहिए।');
  const [waAnnouncement, setWaAnnouncement] = useState('⚡ आज ही FME जॉइन करें और पहले ही दिन से ₹65 / ₹365 / ₹765 डायरेक्ट पेआउट पाएं!');
  const [copiedWaLink, setCopiedWaLink] = useState(false);

  // Modals for inspecting form data and downline network
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<UserProfile | null>(null);
  const [selectedUserForDownline, setSelectedUserForDownline] = useState<UserProfile | null>(null);
  const [viewingProof, setViewingProof] = useState<{
    url: string;
    title: string;
    user?: UserProfile;
  } | null>(null);

  // Reject Modal
  const [rejectingUser, setRejectingUser] = useState<UserProfile | null>(null);
  const [rejectReason, setRejectReason] = useState('पेमेंट स्क्रीनशॉट या UTR विवरण अस्पष्ट पाया गया।');

  // Master Control Settings
  const [settings, setSettings] = useState<SystemSettings>({
    adminUpiId: OFFICIAL_UPI_ID,
    adminUpiName: OFFICIAL_UPI_NAME,
    adminWhatsApp: '918877490845',
    adminEmail: 'freshmoneyearn@gmail.com',
    notice: 'JOINING CHARGE PAYMENT करके JOIN कीजिए और दुसरो को JOIN करके अपनी कमाई शुरु करे।',
    minWithdrawal: 50,
    adminSecretPassword: ADMIN_SECRET_CODE,
    stripeEnabled: true,
    allowDirectRegistration: true,
  });

  // Edit User Modal
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [editFields, setEditFields] = useState<Partial<UserProfile>>({});
  const [editUserUploadingPic, setEditUserUploadingPic] = useState(false);
  const editUserPicInputRef = useRef<HTMLInputElement>(null);

  // Broadcast Center State
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastType, setBroadcastType] = useState<NotificationItem['type']>('broadcast');
  const [sentBroadcasts, setSentBroadcasts] = useState<NotificationItem[]>([]);

  // 1-on-1 Chat Desk State
  const [chatUsers, setChatUsers] = useState<
    { userId: string; name: string; username: string; unreadCount: number; lastMessage?: string; plan: PlanType }[]
  >([]);
  const [selectedChatUser, setSelectedChatUser] = useState<string | null>(null);
  const [chatThread, setChatThread] = useState<ChatMessage[]>([]);
  const [adminReplyText, setAdminReplyText] = useState('');

  useEffect(() => {
    if (isAdminUnlocked) {
      loadData();
    }
  }, [isAdminUnlocked]);

  const loadData = async () => {
    setLoading(true);
    const uList = await getAllUsers();
    setUsers(uList);
    const wList = await getWithdrawals();
    setWithdrawals(wList);
    const s = await getSystemSettings();
    setSettings(s);
    if (s.homeSliderConfig) {
      setSliderConfig(s.homeSliderConfig);
    }
    const allTxns = await getAllTransactions();
    setTransactions(allTxns);
    const notifs = await getNotifications();
    setSentBroadcasts(notifs.filter((n) => n.targetUserId === 'all'));
    const cUsers = await getChatUserList();
    setChatUsers(cUsers);
    setLoading(false);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminPassword(passwordInput)) {
      setIsAdminUnlocked(true);
      sessionStorage.setItem('fme_admin_unlocked', 'true');
      setPasswordError('');
      showToast('एडमिन पैनल अनलॉक!', 'मास्टर कंट्रोल सेंटर में आपका स्वागत है।', 'success');
    } else {
      setPasswordError('गलत एडमिन पासवर्ड! कृपया सही अधिकृत मास्टर पासवर्ड दर्ज करें।');
      showToast('प्रमाणीकरण विफल', 'गलत एडमिन पासवर्ड!', 'error');
    }
  };

  const handleActivate = async (userId: string) => {
    setLoading(true);
    const ok = await activateUserPlan(userId);
    if (ok) {
      setActionMsg(`यूज़र ${userId} की सर्विस एक्टिवेट हो गई और डायरेक्ट पेआउट व 3 LEVEL कमीशन क्रेडिट कर दिया गया!`);
      await loadData();
      if (selectedUserForDetails && selectedUserForDetails.userId === userId) {
        setSelectedUserForDetails((prev) => (prev ? { ...prev, planStatus: 'active' } : null));
      }
      showToast('एक्टिवेशन सफल ✓', `यूज़र ${userId} सक्रिय हो गया और कमीशन वॉलेट में जुड़ गया।`, 'success');
      setTimeout(() => setActionMsg(''), 4000);
    }
    setLoading(false);
  };

  const handleRejectConfirm = async () => {
    if (!rejectingUser) return;
    setLoading(true);
    const ok = await rejectUserPlan(rejectingUser.userId, rejectReason);
    if (ok) {
      showToast('सत्यापन अस्वीकृत', `यूज़र ${rejectingUser.userId} को अस्वीकृति संदेश भेज दिया गया।`, 'info');
      setRejectingUser(null);
      await loadData();
    }
    setLoading(false);
  };

  const handleApproveWithdrawal = async (id: string) => {
    const txnRef = prompt(
      'कृपया UPI / बैंक ट्रांजैक्शन रेफरेंस (UTR) नंबर दर्ज करें:',
      `UPI-${Date.now().toString().slice(-8)}`
    );
    if (txnRef) {
      await updateWithdrawalStatus(id, 'approved', txnRef);
      await loadData();
      showToast('विड्रॉल स्वीकृत!', 'यूजर के बैंक/UPI खाते में दर्ज कर दिया गया।', 'success');
    }
  };

  const handleRejectWithdrawal = async (id: string) => {
    if (confirm('क्या आप इस विड्रॉल को अस्वीकार करना चाहते हैं? राशि वॉलेट में वापस हो जाएगी।')) {
      await updateWithdrawalStatus(id, 'rejected');
      await loadData();
      showToast('विड्रॉल अस्वीकार किया गया', 'राशि वॉलेट में सुरक्षित है।', 'info');
    }
  };

  // Master Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updateSystemSettings(settings);
    if (ok) {
      showToast('सेटिंग्स सेव हो गईं!', 'वेबसाइट मास्टर सेटिंग्स सुरक्षित अपडेट हो गईं।', 'success');
    }
  };

  // Change Admin Secret Password
  const handleSaveAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminPassword || newAdminPassword.trim().length < 4) {
      showToast('त्रुटि', 'पासवर्ड कम से कम 4 अक्षरों का होना चाहिए!', 'error');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      showToast('त्रुटि', 'दोनों पासवर्ड मेल नहीं खाते!', 'error');
      return;
    }
    setLoading(true);
    const ok = await updateSystemSettings({ adminSecretPassword: newAdminPassword.trim() });
    if (ok) {
      setSettings((prev) => ({ ...prev, adminSecretPassword: newAdminPassword.trim() }));
      setPasswordChangeSuccess('गुप्त एडमिन पासवर्ड सफलतापूर्वक अपडेट हो गया है! अब केवल नया पासवर्ड ही काम करेगा।');
      showToast('पासवर्ड बदला गया! ✓', 'नया एडमिन पासवर्ड सुरक्षित कर दिया गया है।', 'success');
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      setTimeout(() => setPasswordChangeSuccess(''), 5000);
    } else {
      showToast('त्रुटि', 'पासवर्ड अपडेट करने में समस्या आई।', 'error');
    }
    setLoading(false);
  };

  // Open Full User Profile Editor
  const handleOpenEditUser = (user: UserProfile) => {
    setEditingUser(user);
    setEditFields({
      userId: user.userId,
      name: user.name,
      username: user.username,
      password: user.password || '123456',
      whatsapp: user.whatsapp,
      telegram: user.telegram || '',
      email: user.email,
      upiId: user.upiId,
      upiName: user.upiName || user.name,
      plan: user.plan,
      planStatus: user.planStatus,
      incomeModel: user.incomeModel || 'level',
      role: user.role,
      profilePic: user.profilePic || '',
      avatarFrame: user.avatarFrame || 'none',
      walletBalance: user.walletBalance,
      totalEarned: user.totalEarned,
      totalWithdrawn: user.totalWithdrawn,
      directReferralCount: user.directReferralCount || 0,
      directReferralIncome: user.directReferralIncome || 0,
    });
  };

  // Save User Edit (Updates Firestore and local session)
  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setLoading(true);
    const ok = await adminUpdateUser(editingUser.userId, editFields);
    if (ok) {
      showToast('यूज़र प्रोफाइल अपडेट सफल! ✓', `यूज़र ${editingUser.userId} (${editFields.name}) की फोटो व संपूर्ण प्रोफाइल विवरण सेव हो गया।`, 'success');
      setEditingUser(null);
      await loadData();
    } else {
      showToast('त्रुटि', 'यूज़र प्रोफाइल अपडेट नहीं हो सका।', 'error');
    }
    setLoading(false);
  };

  // Open User Passbook Modal
  const handleOpenUserPassbook = async (user: UserProfile) => {
    setSelectedPassbookUser(user);
    const txns = await getUserTransactions(user.userId);
    setUserSpecificTxns(txns);
  };

  // Open User Downline Tree Modal
  const handleOpenUserDownlineTree = (user: UserProfile) => {
    setSelectedUserDownlineTree(user);
  };

  // Open Registered User Inspector Modal (Form Review & Verification)
  const handleOpenInspector = async (user: UserProfile) => {
    setInspectingUser(user);
    const acts = await getUserActivityLog(user.userId);
    setInspectingUserActivities(acts);
  };

  // 7-Photo Home Slider Handlers
  const handleUploadSliderPhoto = async (index: number, file: File) => {
    setSliderSlotUploading(index);
    try {
      const result = await compressImageFile(file, 900, 0.85);
      const updatedPhotos = [...(sliderConfig.photos || [])];
      const existingIdx = updatedPhotos.findIndex((p) => p.index === index);
      const newPhotoItem: HomeSliderPhoto = {
        id: `slide-${index}`,
        index,
        url: result.dataUrl,
        title: existingIdx >= 0 ? updatedPhotos[existingIdx].title : `FME स्पेशल ऑफर बैनर ${index}`,
        linkUrl: existingIdx >= 0 ? updatedPhotos[existingIdx].linkUrl : '#plans',
        active: true,
      };

      if (existingIdx >= 0) {
        updatedPhotos[existingIdx] = newPhotoItem;
      } else {
        updatedPhotos.push(newPhotoItem);
      }

      const newConfig: HomePopupSliderConfig = {
        ...sliderConfig,
        photos: updatedPhotos,
      };
      setSliderConfig(newConfig);
      await updateSystemSettings({ homeSliderConfig: newConfig });
      showToast('फोटो अपलोड सफल!', `स्लॉट ${index} में फोटो सेट हो गई और होम पेज पॉपअप में सक्रिय हो गई।`, 'success');
    } catch (err: any) {
      showToast('अपलोड विफल', err?.message || 'फोटो प्रोसेस नहीं हो सकी।', 'error');
    } finally {
      setSliderSlotUploading(null);
    }
  };

  const handleUpdateSliderPhotoField = (index: number, updates: Partial<HomeSliderPhoto>) => {
    const updatedPhotos = [...(sliderConfig.photos || [])];
    const existingIdx = updatedPhotos.findIndex((p) => p.index === index);
    if (existingIdx >= 0) {
      updatedPhotos[existingIdx] = { ...updatedPhotos[existingIdx], ...updates };
    } else {
      updatedPhotos.push({
        id: `slide-${index}`,
        index,
        url: updates.url || '',
        title: updates.title || `स्लॉट ${index}`,
        linkUrl: updates.linkUrl || '#plans',
        active: updates.active !== undefined ? updates.active : true,
      });
    }
    setSliderConfig({ ...sliderConfig, photos: updatedPhotos });
  };

  const handleDeleteSliderPhoto = (index: number) => {
    const filtered = (sliderConfig.photos || []).filter((p) => p.index !== index);
    const newConfig = { ...sliderConfig, photos: filtered };
    setSliderConfig(newConfig);
    updateSystemSettings({ homeSliderConfig: newConfig });
    showToast('फोटो हटाई गई', `स्लॉट ${index} की फोटो हटा दी गई।`, 'info');
  };

  const handleSaveSliderConfig = async () => {
    setLoading(true);
    const ok = await updateSystemSettings({ homeSliderConfig: sliderConfig });
    if (ok) {
      showToast('7 फोटो स्लाइडर सेव हुआ! ✓', 'होम पेज पॉपअप स्लाइडर सेटिंग सफलतापूर्वक लागू हो गई है।', 'success');
    }
    setLoading(false);
  };

  // User Delete
  const handleDeleteUser = async (userId: string) => {
    if (confirm(`चेतावनी: क्या आप सचमुच यूज़र ${userId} को पूरी तरह डिलीट करना चाहते हैं? यह क्रिया वापस नहीं होगी।`)) {
      const ok = await adminDeleteUser(userId);
      if (ok) {
        showToast('यूज़र डिलीट किया गया', `यूज़र ${userId} सिस्टम से हटा दिया गया।`, 'info');
        await loadData();
      }
    }
  };

  // Send Broadcast to All
  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;
    await sendBroadcastNotification(broadcastTitle.trim(), broadcastMessage.trim(), broadcastType);
    showToast('ब्रॉडकास्ट प्रसारित!', 'सभी यूज़र्स को तुरंत नया नोटिफिकेशन भेज दिया गया।', 'success');
    setBroadcastTitle('');
    setBroadcastMessage('');
    await loadData();
  };

  // Chat select & send
  const handleSelectChatUser = async (userId: string) => {
    setSelectedChatUser(userId);
    const msgs = await getChatMessages(userId);
    setChatThread(msgs);
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChatUser || !adminReplyText.trim()) return;
    const sent = await sendChatMessage({
      fromUserId: 'FME_ADMIN',
      toUserId: selectedChatUser,
      senderName: 'विकास कुमार (सुपर एडमिन)',
      senderRole: 'admin',
      message: adminReplyText.trim(),
    });
    setChatThread((prev) => [...prev, sent]);
    setAdminReplyText('');
    showToast('संदेश भेजा गया ✓', 'यूजर को पर्सनल गाइड उत्तर प्रेषित हुआ।', 'success');
  };

  // Filtered users for table
  const filteredUsers = users.filter(
    (u) =>
      u.userId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.whatsapp.includes(searchQuery) ||
      u.sponsorId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 🔒 IF NOT UNLOCKED: RENDER STRICT PASSWORD GATE (RAINAKSH)
  if (!isAdminUnlocked) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border-2 border-amber-400 dark:border-amber-600 rounded-3xl shadow-2xl p-7 text-center space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              सुरक्षित एडमिन पैनल (Secret Admin Gate)
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              यह पैनल केवल अधिकृत मास्टर एडमिन के लिए आरक्षित है। प्रवेश करने के लिए अपना गुप्त एडमिन पासवर्ड दर्ज करें।
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-3.5 text-left">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                मास्टर एडमिन पासवर्ड (Secret Password):
              </label>
              <div className="relative">
                <input
                  type={showAdminPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="एडमिन पासवर्ड दर्ज करें..."
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-sm focus:ring-2 focus:ring-[#2874f0] focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword(!showAdminPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
                  title={showAdminPassword ? 'पासवर्ड छुपाएं' : 'पासवर्ड देखें'}
                >
                  {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && (
                <div className="text-xs text-red-600 font-bold mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onBackToApp}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer hover:bg-slate-100"
              >
                रद्द करें
              </button>
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl bg-[#2874f0] hover:bg-blue-600 active:scale-98 text-white font-black text-xs cursor-pointer shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>अनलॉक करें</span>
              </button>
            </div>
          </form>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
            FME सुरक्षित डेटाबेस एन्क्रिप्शन सक्रिय है।
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
      {/* Top Banner & Navigation Header */}
      <div className="p-4 sm:p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-[#2874f0] text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-indigo-700/40">
        <div className="flex items-center gap-3 sm:gap-4">
          <FmeLogo variant="icon" size="md" withGlow={true} />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-2xl font-black tracking-tight">
                FME मास्टर एडमिन पैनल (Control Hub)
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-black uppercase flex items-center gap-1 shadow-xs">
                <ShieldCheck className="w-3 h-3" />
                <span>अधिकृत एडमिन</span>
              </span>
            </div>
            <p className="text-xs text-blue-100 mt-0.5">
              स्वागत है विकास कुमार! सम्पूर्ण वेबसाइट, यूज़र्स, पासबुक हिसाब-किताब, पेमेंट्स, ब्रॉडकास्ट व चैट का पूर्ण नियंत्रण।
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={loadData}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            title="रिफ्रेश करें"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">रिफ्रेश</span>
          </button>

          <button
            type="button"
            onClick={onBackToApp}
            className="py-2.5 px-4 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all shadow-sm active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>डैशबोर्ड / ऐप में लौटें</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'users'
              ? 'bg-[#2874f0] text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>यूज़र्स & वेरिफिकेशन ({users.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('passbook')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'passbook'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md ring-2 ring-emerald-400'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Receipt className="w-4 h-4 text-emerald-400" />
          <span>📊 रेफरल पासबुक & हिसाब-किताब</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('slider_manager')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'slider_manager'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md ring-2 ring-amber-400'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Sliders className="w-4 h-4 text-amber-400" />
          <span>🖼️ 7 फोटो पॉपअप स्लाइडर</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('control')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'control'
              ? 'bg-[#2874f0] text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>वेबसाइट मास्टर कंट्रोल</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('broadcast')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'broadcast'
              ? 'bg-[#2874f0] text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>ब्रॉडकास्ट नोटिफिकेशन</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'chat'
              ? 'bg-[#2874f0] text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>1-on-1 यूजर प्राइवेट चैट</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('withdrawals')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'withdrawals'
              ? 'bg-[#2874f0] text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <ArrowDownToLine className="w-4 h-4" />
          <span>विड्रॉल अनुरोध ({withdrawals.filter((w) => w.status === 'pending').length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('whatsapp_page')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'whatsapp_page'
              ? 'bg-[#25D366] text-white shadow-md'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <MessageCircle className="w-4 h-4 text-emerald-500" />
          <span>व्हाट्सएप पेज क्रिएटर</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('logo_manager')}
          className={`py-2.5 px-4 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-all shrink-0 ${
            activeTab === 'logo_manager'
              ? 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-slate-950 shadow-md ring-2 ring-yellow-400'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>🎨 ब्रांड लोगो स्टूडियो & फोन अपलोड</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* 1️⃣ USERS & VERIFICATION TAB (WITH ACCEPT / REJECT / PROOF) */}
      {/* ======================================================== */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* 🌟 SUPER ADMIN & DEMO USER PROFILES SPOTLIGHT (DIRECT 1-CLICK EDIT) */}
          <div className="p-4 sm:p-5 rounded-3xl bg-linear-to-r from-purple-950 via-indigo-950 to-slate-900 text-white border border-purple-500/40 shadow-xl space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-purple-800/50 pb-2.5">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                <h3 className="text-sm sm:text-base font-black text-white">
                  सुपर एडमिन एवं डेमो यूज़र्स प्रोफाइल कंट्रोल (Spotlight)
                </h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-400 text-slate-950">
                1-क्लिक फोटो व संपूर्ण विवरण एडिट
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {users
                .filter(
                  (u) =>
                    u.role === 'admin' ||
                    ['FME_ADMIN', 'FME1024', 'FME2041', 'FME2042', 'FME3091', 'FME3092'].includes(u.userId)
                )
                .map((u) => (
                  <div
                    key={u.userId}
                    className="p-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={
                            u.profilePic ||
                            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                          }
                          alt={u.name}
                          className="w-10 h-10 rounded-full object-cover border-2 border-yellow-400 shadow-xs"
                        />
                        {u.role === 'admin' && (
                          <span className="absolute -bottom-1 -right-1 px-1 bg-purple-700 text-white text-[8px] font-black rounded-full">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-black text-xs text-white truncate">{u.name}</div>
                        <div className="text-[10px] font-mono text-yellow-300 font-bold">
                          {u.userId} · ₹{u.plan}
                        </div>
                        <div className="text-[10px] text-emerald-300 font-bold">
                          बैलेंस: ₹{u.walletBalance.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenEditUser(u)}
                      className="px-2.5 py-1.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-[11px] font-black shrink-0 cursor-pointer shadow-xs active:scale-95 transition-all flex items-center gap-1"
                      title="प्रोफाइल व फोटो एडिट करें"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>एडिट</span>
                    </button>
                  </div>
                ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="यूज़र ID, नाम, फ़ोन, स्पॉन्सर ID या ईमेल से खोजें..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:ring-2 focus:ring-[#2874f0] focus:outline-hidden"
              />
            </div>
            <div className="text-xs text-slate-500 font-semibold shrink-0">
              कुल सदस्य: <strong>{filteredUsers.length}</strong>
            </div>
          </div>

          {/* Users Table */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                    <th className="p-3.5 font-bold">सदस्य / ID</th>
                    <th className="p-3.5 font-bold">प्लान & स्थिति</th>
                    <th className="p-3.5 font-bold">पेमेंट प्रूफ</th>
                    <th className="p-3.5 font-bold">स्पॉन्सर</th>
                    <th className="p-3.5 font-bold">वॉलेट बैलेंस</th>
                    <th className="p-3.5 font-bold text-right">कार्य (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.map((u) => {
                    const isPending = u.planStatus === 'pending';
                    const isRejected = u.planStatus === 'rejected';
                    const hasProof = !!u.paymentProof;

                    return (
                      <tr key={u.userId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="p-3.5">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={u.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                              alt=""
                              className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                                <span>{u.name}</span>
                                {u.role === 'admin' && (
                                  <span className="text-[9px] bg-purple-100 text-purple-800 px-1 rounded">Admin</span>
                                )}
                              </div>
                              <div className="font-mono text-[11px] text-slate-500 font-bold">{u.userId}</div>
                              <div className="text-[10px] text-slate-400">@{u.username} · {u.whatsapp}</div>
                            </div>
                          </div>
                        </td>

                        <td className="p-3.5">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-black font-mono text-slate-900 dark:text-white">
                                ₹{u.plan} प्लान
                              </span>
                              <span
                                className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                                  u.incomeModel === 'level'
                                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                }`}
                              >
                                {u.incomeModel === 'level' ? '🌳 3-लेवल' : '⚡ डायरेक्ट'}
                              </span>
                            </div>
                            <div>
                              {u.planStatus === 'active' ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                  ✓ सक्रिय
                                </span>
                              ) : isRejected ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                                  अस्वीकृत
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 animate-pulse">
                                  सत्यापन बाकी
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Payment Proof Column */}
                        <td className="p-3.5">
                          {hasProof ? (
                            <div className="flex items-center gap-2">
                              <img
                                src={u.paymentProof}
                                alt="Proof"
                                onClick={() =>
                                  setViewingProof({
                                    url: u.paymentProof!,
                                    title: `${u.name} (${u.userId}) - ₹${u.plan}`,
                                    user: u,
                                  })
                                }
                                className="w-10 h-10 rounded-lg object-cover border-2 border-emerald-500 cursor-pointer hover:scale-105 transition-transform"
                                title="क्लिक करके ज़ूम करें"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setViewingProof({
                                    url: u.paymentProof!,
                                    title: `${u.name} (${u.userId}) - ₹${u.plan}`,
                                    user: u,
                                  })
                                }
                                className="text-[11px] font-bold text-[#2874f0] hover:underline"
                              >
                                रसीद देखें
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400">अपलोड नहीं</span>
                          )}
                        </td>

                        <td className="p-3.5">
                          <div className="font-mono font-bold text-slate-700 dark:text-slate-300">
                            {u.sponsorId}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate max-w-[120px]">{u.sponsorName}</div>
                        </td>

                        <td className="p-3.5 font-bold font-mono text-emerald-600 dark:text-emerald-400">
                          ₹{u.walletBalance.toLocaleString('en-IN')}
                        </td>

                        {/* Actions: Accept, Reject, Details, Downline */}
                        <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                          {isPending && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleActivate(u.userId)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-xs inline-flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>स्वीकार (Accept)</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setRejectingUser(u)}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs cursor-pointer shadow-xs inline-flex items-center gap-1"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>अस्वीकार</span>
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => handleOpenInspector(u)}
                            className="px-2 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-bold text-xs cursor-pointer inline-flex items-center gap-1"
                            title="रिव्यू व सत्यापन"
                          >
                            <FileText className="w-3 h-3" />
                            <span>रिव्यू</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenEditUser(u)}
                            className="px-2 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 font-bold text-xs cursor-pointer inline-flex items-center gap-1"
                            title="प्रोफाइल व फोटो एडिट"
                          >
                            <Edit className="w-3 h-3" />
                            <span>एडिट</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenUserPassbook(u)}
                            className="px-2 py-1.5 rounded-lg border border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 font-bold text-xs cursor-pointer inline-flex items-center gap-1"
                            title="पासबुक लेज़र"
                          >
                            <Receipt className="w-3 h-3" />
                            <span>पासबुक</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenUserDownlineTree(u)}
                            className="px-2 py-1.5 rounded-lg border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 font-bold text-xs cursor-pointer inline-flex items-center gap-1"
                            title="डाउनलाइन टीम"
                          >
                            <GitBranch className="w-3 h-3" />
                            <span>टीम</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 📊 REFERRAL AUDIT PASSBOOK & COMMISSION REAL-TIME LEDGER */}
      {/* ======================================================== */}
      {activeTab === 'passbook' && (
        <div className="space-y-6">
          {/* Top 4 Real-time KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] sm:text-xs font-bold text-slate-500">कुल पंजीकृत सदस्य</span>
                <Users className="w-4 h-4 text-[#2874f0]" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono">
                {users.length}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                सक्रिय: {users.filter((u) => u.planStatus === 'active').length} | पेंडिंग: {users.filter((u) => u.planStatus === 'pending').length}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/40 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400">कुल वास्तविक कमीशन</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-emerald-600 font-mono">
                ₹{users.reduce((acc, u) => acc + (u.totalEarned || 0), 0).toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-emerald-600/80 mt-1">
                केवल अप्रूव्ड व सक्रिय सदस्यों का कमीशन
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900/40 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] sm:text-xs font-bold text-blue-700 dark:text-blue-400">कुल पेड विथड्रॉल</span>
                <ArrowDownToLine className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-blue-600 font-mono">
                ₹{withdrawals.filter((w) => w.status === 'approved').reduce((acc, w) => acc + w.amount, 0).toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-blue-600/80 mt-1">
                सफलतापूर्वक ट्रांसफर किए गए पेआउट्स
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-slate-900 border border-amber-300 dark:border-amber-700 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] sm:text-xs font-black text-amber-800 dark:text-amber-300">शुद्ध देय राशि (Net Payable)</span>
                <DollarSign className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-400 font-mono">
                ₹{users.reduce((acc, u) => acc + (u.walletBalance || 0), 0).toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] font-bold text-amber-700/90 mt-1">
                सभी यूज़र्स के वॉलेट में मौजूद बकाया देनदारी
              </div>
            </div>
          </div>

          {/* Sub-tab Navigation */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPassbookSubTab('users_ledger')}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  passbookSubTab === 'users_ledger'
                    ? 'bg-[#2874f0] text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                1. यूज़र-वाइज़ रेफरल व पेबल लेज़र
              </button>
              <button
                type="button"
                onClick={() => setPassbookSubTab('live_stream')}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                  passbookSubTab === 'live_stream'
                    ? 'bg-[#2874f0] text-white shadow-md'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                2. मास्टर लाइव पासबुक स्ट्रीम ({transactions.length})
              </button>
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="यूज़र ID, नाम या स्पॉन्सर खोजें..."
                value={passbookSearch}
                onChange={(e) => setPassbookSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Sub-tab 1: Users Referral & Payable Ledger */}
          {passbookSubTab === 'users_ledger' && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-[#2874f0]" />
                    <span>रेफरल हिसाब-किताब एवं देय पासबुक (Real-Time Joining & Payable Ledger)</span>
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                    प्रत्येक यूज़र की सटीक जॉइनिंग दिनांक-समय, स्पॉन्सर, टीम साइज, जनरेट कमीशन व देनदारी
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[760px]">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-3">यूज़र विवरण</th>
                      <th className="p-3">स्पॉन्सर (किसे रेफर किया)</th>
                      <th className="p-3">जॉइनिंग दिनांक व समय</th>
                      <th className="p-3 text-center">डायरेक्ट टीम (सक्रिय / कुल)</th>
                      <th className="p-3 text-right">कुल कमीशन जनरेट</th>
                      <th className="p-3 text-right">निकाला गया (Paid)</th>
                      <th className="p-3 text-right">शुद्ध देय राशि (Net Payable)</th>
                      <th className="p-3 text-center">एक्शन</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {users
                      .filter((u) => {
                        const q = passbookSearch.toLowerCase();
                        return (
                          u.name.toLowerCase().includes(q) ||
                          u.userId.toLowerCase().includes(q) ||
                          (u.sponsorId || '').toLowerCase().includes(q) ||
                          (u.upiId || '').toLowerCase().includes(q)
                        );
                      })
                      .map((u) => {
                        const directTotal = users.filter((x) => x.sponsorId === u.userId).length;
                        const directActive = users.filter((x) => x.sponsorId === u.userId && x.planStatus === 'active').length;
                        return (
                          <tr key={u.userId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0">
                                  {u.profilePic ? (
                                    <img src={u.profilePic} alt={u.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center font-bold text-xs text-slate-500">
                                      {u.name.charAt(0)}
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                                    <span>{u.name}</span>
                                    {u.role === 'admin' && (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold">एडमिन</span>
                                    )}
                                  </div>
                                  <div className="font-mono text-[11px] text-slate-500">
                                    {u.userId} · ₹{u.plan}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="font-mono font-bold text-slate-700 dark:text-slate-300">
                                {u.sponsorId || 'FME_ADMIN'}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {u.sponsorId ? (users.find((s) => s.userId === u.sponsorId)?.name || 'सीधा स्पॉन्सर') : 'मुख्य कंपनी'}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="text-[11px] font-mono text-slate-800 dark:text-slate-200 flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                <span>{formatExactDateTime(u.createdAt)}</span>
                              </div>
                            </td>
                            <td className="p-3 text-center">
                              <span className="font-mono font-black text-emerald-600">
                                {directActive}
                              </span>
                              <span className="text-slate-400 text-[11px]"> / {directTotal} सदस्य</span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="font-mono font-bold text-emerald-600">
                                ₹{(u.totalEarned || 0).toLocaleString('en-IN')}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="font-mono text-slate-600 dark:text-slate-400">
                                ₹{(u.totalWithdrawn || 0).toLocaleString('en-IN')}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <span className="font-mono font-black text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-800/60 inline-block">
                                ₹{(u.walletBalance || 0).toLocaleString('en-IN')}
                              </span>
                            </td>
                            <td className="p-3 text-center">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleOpenUserPassbook(u)}
                                  className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] cursor-pointer shadow-xs inline-flex items-center gap-1"
                                >
                                  <Receipt className="w-3 h-3" />
                                  <span>पासबुक</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenUserDownlineTree(u)}
                                  className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 font-bold text-[11px] cursor-pointer inline-flex items-center gap-1"
                                >
                                  <GitBranch className="w-3 h-3" />
                                  <span>टीम</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sub-tab 2: Master Live Passbook Stream */}
          {passbookSubTab === 'live_stream' && (
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden space-y-4 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <History className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                    <span>मास्टर रियल-टाइम पासबुक स्ट्रीम (Live Transaction & Referral Feed)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    हर एक लेन-देन, कमीशन क्रेडिट, व पेआउट का लाइव रिकॉर्ड सेकंड-दर-सेकंड समय के साथ
                  </p>
                </div>

                {/* Filter selector */}
                <div className="flex items-center gap-2">
                  <select
                    value={passbookTypeFilter}
                    onChange={(e) => setPassbookTypeFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                  >
                    <option value="all">सभी प्रकार (All Types)</option>
                    <option value="commission">रेफरल कमीशन (+)</option>
                    <option value="withdrawal">विथड्रॉल पेआउट (-)</option>
                    <option value="reward">रिवार्ड / बोनस (+)</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-3">दिनांक व सटीक समय</th>
                      <th className="p-3">यूज़र विवरण</th>
                      <th className="p-3">प्रकार</th>
                      <th className="p-3 text-right">राशि (₹)</th>
                      <th className="p-3">विवरण / स्रोत (किसे रेफर किया)</th>
                      <th className="p-3 text-center">स्थिति</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {transactions
                      .filter((t) => {
                        if (passbookTypeFilter === 'commission') {
                          if (!t.type.startsWith('commission')) return false;
                        } else if (passbookTypeFilter === 'withdrawal') {
                          if (t.type !== 'withdrawal') return false;
                        } else if (passbookTypeFilter === 'reward') {
                          if (t.type !== 'bonus') return false;
                        }
                        const q = passbookSearch.toLowerCase();
                        if (!q) return true;
                        return (
                          t.userId.toLowerCase().includes(q) ||
                          t.description.toLowerCase().includes(q) ||
                          t.id.toLowerCase().includes(q)
                        );
                      })
                      .map((t) => {
                        const targetUser = users.find((u) => u.userId === t.userId);
                        const isCredit = t.amount > 0 && t.type !== 'withdrawal';
                        return (
                          <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-3 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {formatExactDateTime(t.createdAt)}
                            </td>
                            <td className="p-3">
                              <div className="font-bold text-slate-900 dark:text-white">
                                {targetUser?.name || t.userId}
                              </div>
                              <div className="font-mono text-[10px] text-slate-500">{t.userId}</div>
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  t.type.startsWith('commission')
                                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                    : t.type === 'withdrawal'
                                    ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300'
                                    : 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300'
                                }`}
                              >
                                {t.type.startsWith('commission')
                                  ? 'रेफरल कमीशन'
                                  : t.type === 'withdrawal'
                                  ? 'विथड्रॉल'
                                  : t.type === 'bonus'
                                  ? 'रिवार्ड / बोनस'
                                  : 'प्लान / ट्रांजेक्शन'}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <span
                                className={`font-mono font-black text-xs ${
                                  isCredit ? 'text-emerald-600' : 'text-red-600'
                                }`}
                              >
                                {isCredit ? '+' : '-'} ₹{Math.abs(t.amount).toLocaleString('en-IN')}
                              </span>
                            </td>
                            <td className="p-3 text-slate-700 dark:text-slate-300 text-[11px]">
                              {t.description}
                            </td>
                            <td className="p-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  t.status === 'completed'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : t.status === 'pending'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {t.status === 'completed'
                                  ? 'सफल ✓'
                                  : t.status === 'pending'
                                  ? 'प्रक्रियाधीन'
                                  : 'अस्वीकृत'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 🖼️ 7-PHOTO HOME POPUP SLIDER MANAGER */}
      {/* ======================================================== */}
      {activeTab === 'slider_manager' && (
        <div className="space-y-6">
          {/* Top Info Banner */}
          <div className="p-4 sm:p-6 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sliders className="w-6 h-6 text-amber-300 shrink-0" />
                <div>
                  <h3 className="text-base sm:text-lg font-black">
                    7 फोटो होम पेज पॉपअप स्लाइडर प्रबंधक
                  </h3>
                  <p className="text-xs text-blue-100 mt-0.5">
                    यह स्लाइडर सिर्फ होम पेज पर पॉपअप के रूप में खुलता है। जिस साइज की फोटो होगी, पॉपअप उसी साइज का ऑटो-एडजस्ट होकर ज़ूम इन/आउट इफ़ेक्ट के साथ दिखेगा।
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowSliderLivePreview(true)}
                  className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 transition-all"
                >
                  <Eye className="w-4 h-4" />
                  <span>लाइव प्रीव्यू देखें</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveSliderConfig}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer shadow-md inline-flex items-center justify-center gap-1.5 transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>सभी फोटो सेव करें</span>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-white/20 flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={sliderConfig.enabled}
                  onChange={(e) => setSliderConfig({ ...sliderConfig, enabled: e.target.checked })}
                  className="w-4 h-4 accent-amber-400"
                />
                <span>होम पेज पॉपअप स्लाइडर सक्रिय रखें</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={sliderConfig.autoPlay}
                  onChange={(e) => setSliderConfig({ ...sliderConfig, autoPlay: e.target.checked })}
                  className="w-4 h-4 accent-amber-400"
                />
                <span>ऑटो-प्ले (स्वतः अगली फोटो बदले)</span>
              </label>

              <div className="flex items-center gap-1.5">
                <span>स्पीड:</span>
                <select
                  value={sliderConfig.intervalSeconds}
                  onChange={(e) => setSliderConfig({ ...sliderConfig, intervalSeconds: Number(e.target.value) })}
                  className="bg-black/30 text-white rounded-lg px-2 py-1 text-xs border border-white/30"
                >
                  <option value={2}>2 सेकंड</option>
                  <option value={3.5}>3.5 सेकंड</option>
                  <option value={5}>5 सेकंड</option>
                  <option value={7}>7 सेकंड</option>
                </select>
              </div>

              <div className="text-[11px] text-amber-200 font-bold ml-auto">
                ⚠️ नियम: यदि 0 फोटो अपलोड होंगी, तो होम पेज पर कोई पॉपअप नहीं आएगा।
              </div>
            </div>
          </div>

          {/* 7 Photo Slots Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7].map((slotIdx) => {
              const photo = (sliderConfig.photos || []).find((p) => p.index === slotIdx);
              const isUploading = sliderSlotUploading === slotIdx;
              const hasPhoto = Boolean(photo && photo.url && photo.url.trim().length > 0);

              return (
                <div
                  key={slotIdx}
                  className={`rounded-3xl p-4.5 border transition-all ${
                    hasPhoto
                      ? 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-900/50 shadow-sm'
                      : 'bg-slate-50/70 dark:bg-slate-900/40 border-dashed border-slate-300 dark:border-slate-800'
                  }`}
                >
                  {/* Slot Top Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white text-xs font-black flex items-center justify-center">
                        {slotIdx}
                      </span>
                      <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                        फोटो स्लॉट #{slotIdx}
                      </span>
                    </div>

                    {hasPhoto && (
                      <label className="flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={photo?.active ?? true}
                          onChange={(e) =>
                            handleUpdateSliderPhotoField(slotIdx, { active: e.target.checked })
                          }
                          className="w-3.5 h-3.5 accent-indigo-600"
                        />
                        <span>सक्रिय</span>
                      </label>
                    )}
                  </div>

                  {/* Photo Preview Box */}
                  <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-[16/10] flex items-center justify-center border border-slate-200 dark:border-slate-800 mb-3 group">
                    {hasPhoto ? (
                      <>
                        <img
                          src={photo!.url}
                          alt={`Slot ${slotIdx}`}
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                          <button
                            type="button"
                            onClick={() => handleDeleteSliderPhoto(slotIdx)}
                            className="px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>हटाएं</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-3 text-slate-400">
                        <ImageIcon className="w-7 h-7 mx-auto mb-1 opacity-50" />
                        <span className="text-[11px]">खाली स्लॉट</span>
                      </div>
                    )}

                    {isUploading && (
                      <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-2 text-white">
                        <div className="w-6 h-6 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                        <span className="text-[10px] font-bold">कंप्रेसिंग...</span>
                      </div>
                    )}
                  </div>

                  {/* Upload from Phone / Gallery Button */}
                  <div className="space-y-2 text-xs">
                    <label className="w-full py-2 px-3 rounded-xl border border-dashed border-indigo-300 dark:border-indigo-700 hover:border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-300 font-bold text-center cursor-pointer flex items-center justify-center gap-1.5 transition-all">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{hasPhoto ? 'फोटो बदलें (गैलरी से)' : 'फोन / गैलरी से फोटो अपलोड करें'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadSliderPhoto(slotIdx, file);
                        }}
                      />
                    </label>

                    {/* Or URL input */}
                    <div>
                      <input
                        type="text"
                        placeholder="या डायरेक्ट इमेज URL पेस्ट करें..."
                        value={photo?.url || ''}
                        onChange={(e) =>
                          handleUpdateSliderPhotoField(slotIdx, { url: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                      />
                    </div>

                    {/* Title */}
                    <div>
                      <input
                        type="text"
                        placeholder="बैनर शीर्षक / ऑफर टेक्स्ट (वैकल्पिक)"
                        value={photo?.title || ''}
                        onChange={(e) =>
                          handleUpdateSliderPhotoField(slotIdx, { title: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                      />
                    </div>

                    {/* Redirect Link */}
                    <div>
                      <input
                        type="text"
                        placeholder="क्लिक करने पर लिंक URL (#plans, whatsapp...)"
                        value={photo?.linkUrl || ''}
                        onChange={(e) =>
                          handleUpdateSliderPhotoField(slotIdx, { linkUrl: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2️⃣ WEBSITE MASTER CONTROL (SETTINGS & USER MANAGEMENT) */}
      {/* ======================================================== */}
      {activeTab === 'control' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Site Global Configuration Form (5 cols) */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#2874f0]" />
                <h3 className="text-base font-black text-slate-900 dark:text-white">वेबसाइट मास्टर सेटिंग्स</h3>
              </div>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                लाइव
              </span>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  आधिकारिक UPI आईडी (Payment Receiver):
                </label>
                <input
                  type="text"
                  required
                  value={settings.adminUpiId}
                  onChange={(e) => setSettings({ ...settings, adminUpiId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  UPI खाताधारक नाम:
                </label>
                <input
                  type="text"
                  required
                  value={settings.adminUpiName}
                  onChange={(e) => setSettings({ ...settings, adminUpiName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  एडमिन WhatsApp नंबर:
                </label>
                <input
                  type="text"
                  required
                  value={settings.adminWhatsApp}
                  onChange={(e) => setSettings({ ...settings, adminWhatsApp: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  होम पेज विशेष सूचना (Announcement):
                </label>
                <textarea
                  rows={3}
                  value={settings.notice}
                  onChange={(e) => setSettings({ ...settings, notice: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  न्यूनतम विड्रॉल राशि (₹):
                </label>
                <input
                  type="number"
                  value={settings.minWithdrawal}
                  onChange={(e) => setSettings({ ...settings, minWithdrawal: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
              >
                <Save className="w-4 h-4" />
                <span>मास्टर सेटिंग्स सेव करें</span>
              </button>
            </form>

            {/* Dedicated Change Admin Secret Password Card */}
            <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-500" />
                <h4 className="text-sm font-black text-slate-900 dark:text-white">
                  एडमिन का गुप्त पासवर्ड बदलें (Secret Master Password)
                </h4>
              </div>
              <p className="text-[11px] text-slate-500">
                यह पासवर्ड केवल आपके पास गोपनीय रहेगा। किसी भी अन्य स्क्रीन या यूज़र को कभी नहीं दिखेगा।
              </p>

              {passwordChangeSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                  ✓ {passwordChangeSuccess}
                </div>
              )}

              <form onSubmit={handleSaveAdminPassword} className="space-y-2.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    नया गुप्त पासवर्ड दर्ज करें:
                  </label>
                  <input
                    type="password"
                    placeholder="नया गुप्त पासवर्ड..."
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    नए पासवर्ड की पुष्टि करें:
                  </label>
                  <input
                    type="password"
                    placeholder="वही पासवर्ड दोबारा लिखें..."
                    value={confirmAdminPassword}
                    onChange={(e) => setConfirmAdminPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-xs"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>नया गुप्त पासवर्ड सेव करें</span>
                </button>
              </form>
            </div>
          </div>

          {/* User Master Management Panel (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  यूज़र डेटा पूर्ण नियंत्रण (User Master Control)
                </h3>
              </div>
              <span className="text-[11px] text-slate-500">ID, पासवर्ड, प्लान, वॉलेट एडिट</span>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                नीचे किसी भी यूज़र को चुनें। आप उसका FME ID, पासवर्ड, मोबाइल, प्लान, वॉलेट बैलेंस आदि सीधे बदल या डिलीट कर सकते हैं।
              </p>

              <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                {users.map((u) => (
                  <div
                    key={u.userId}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span className="font-mono text-emerald-600 font-black">{u.userId}</span>
                        <span>· {u.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        पासवर्ड: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{u.password || '******'}</span> · वॉलेट: ₹{u.walletBalance} · प्लान: ₹{u.plan}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUser(u);
                          setEditFields({
                            name: u.name,
                            userId: u.userId,
                            password: u.password,
                            plan: u.plan,
                            walletBalance: u.walletBalance,
                            whatsapp: u.whatsapp,
                            upiId: u.upiId,
                            planStatus: u.planStatus,
                          });
                        }}
                        className="p-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>एडिट</span>
                      </button>

                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u.userId)}
                          className="p-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-bold text-xs cursor-pointer"
                          title="यूज़र डिलीट करें"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3️⃣ BROADCAST NOTIFICATION SENDER */}
      {/* ======================================================== */}
      {activeTab === 'broadcast' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Megaphone className="w-5 h-5 text-[#2874f0]" />
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                सभी यूज़र्स को एक साथ संदेश भेजें (Broadcast to All)
              </h3>
            </div>

            <form onSubmit={handleSendBroadcast} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  नोटिफिकेशन शीर्षक (Title):
                </label>
                <input
                  type="text"
                  required
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="उदा. 📢 विशेष सूचना: डायरेक्ट पेआउट जारी!"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  प्रकार (Category):
                </label>
                <select
                  value={broadcastType}
                  onChange={(e) => setBroadcastType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="broadcast">📢 सामान्य घोषणा (Broadcast)</option>
                  <option value="payout">💰 पेआउट अलर्ट (Payout)</option>
                  <option value="system">⚡ सिस्टम अपडेट (System Update)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  विस्तृत संदेश (Full Message):
                </label>
                <textarea
                  rows={4}
                  required
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  placeholder="यहाँ वह पूरा संदेश लिखें जो सभी उपयोगकर्ताओं के डैशबोर्ड नोटिफिकेशन में तुरंत दिखेगा..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-[#2874f0] hover:bg-blue-600 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Send className="w-4 h-4" />
                <span>📢 सभी {users.length} यूज़र्स को तुरंत प्रसारित करें</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              भेजे गए हालिया ब्रॉडकास्ट्स
            </h3>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {sentBroadcasts.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs"
                >
                  <div className="flex justify-between items-center font-bold text-slate-900 dark:text-white">
                    <span>{b.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                    {b.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4️⃣ 1-ON-1 USER PRIVATE CHAT & PERSONAL GUIDE DESK */}
      {/* ======================================================== */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[500px]">
          {/* User List Column (4 cols) */}
          <div className="lg:col-span-4 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#2874f0]" />
              <span>यूजर चैट इनबॉक्स</span>
            </h3>

            <div className="space-y-2 max-h-[460px] overflow-y-auto">
              {chatUsers.map((u) => {
                const isSelected = selectedChatUser === u.userId;
                return (
                  <button
                    key={u.userId}
                    type="button"
                    onClick={() => handleSelectChatUser(u.userId)}
                    className={`w-full p-3 rounded-2xl text-left transition-all cursor-pointer flex items-center justify-between border ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-[#2874f0] ring-1 ring-[#2874f0]'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {u.name}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500">
                        {u.userId} · ₹{u.plan}
                      </div>
                      {u.lastMessage && (
                        <div className="text-[10px] text-slate-400 truncate mt-0.5 max-w-[170px]">
                          {u.lastMessage}
                        </div>
                      )}
                    </div>

                    {u.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                        {u.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chat Column (8 cols) */}
          <div className="lg:col-span-8 p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            {selectedChatUser ? (
              <>
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      बातचीत: {users.find((u) => u.userId === selectedChatUser)?.name} ({selectedChatUser})
                    </h4>
                    <span className="text-[11px] text-emerald-600 font-semibold">
                      1-on-1 व्यक्तिगत मार्गदर्शन मोड
                    </span>
                  </div>

                  <a
                    href={`https://wa.me/${users.find((u) => u.userId === selectedChatUser)?.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                {/* Messages */}
                <div className="my-4 space-y-3 overflow-y-auto max-h-[350px] p-2 flex-1">
                  {chatThread.map((m) => {
                    const isAdmin = m.senderRole === 'admin';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'} space-y-1`}
                      >
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {isAdmin ? 'आप (सुपर एडमिन)' : m.senderName}
                        </span>
                        <div
                          className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                            isAdmin
                              ? 'bg-[#2874f0] text-white rounded-br-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-bl-xs'
                          }`}
                        >
                          {m.message}
                        </div>
                        <span className="text-[9px] text-slate-400">
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendAdminReply} className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <input
                    type="text"
                    value={adminReplyText}
                    onChange={(e) => setAdminReplyText(e.target.value)}
                    placeholder="यूज़र को व्यक्तिगत गाइड / उत्तर लिखें..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#2874f0] hover:bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>उत्तर भेजें</span>
                  </button>
                </form>
              </>
            ) : (
              <div className="m-auto text-center p-8 text-xs text-slate-400 space-y-2">
                <MessageSquare className="w-10 h-10 mx-auto text-slate-300" />
                <div>बाईं सूची से किसी भी यूज़र को चुनकर 1-ऑन-1 चैट और गाइडेंस शुरू करें।</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 5️⃣ WITHDRAWALS TAB */}
      {/* ======================================================== */}
      {activeTab === 'withdrawals' && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs font-bold">
            <span>पेंडिंग व प्रोसेस किए गए विड्रॉल अनुरोध</span>
            <span className="text-slate-500">कुल: {withdrawals.length}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                  <th className="p-3">सदस्य</th>
                  <th className="p-3">राशि</th>
                  <th className="p-3">UPI विवरण</th>
                  <th className="p-3">तिथि</th>
                  <th className="p-3">स्थिति</th>
                  <th className="p-3 text-right">कार्य</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="p-3">
                      <div className="font-bold">{w.userName}</div>
                      <div className="font-mono text-slate-500">{w.userId}</div>
                    </td>
                    <td className="p-3 font-mono font-black text-emerald-600 text-sm">₹{w.amount}</td>
                    <td className="p-3">
                      <div className="font-mono font-bold">{w.upiId}</div>
                      <div className="text-[10px] text-slate-400">{w.upiName}</div>
                    </td>
                    <td className="p-3 text-slate-500">{new Date(w.createdAt).toLocaleDateString()}</td>
                    <td className="p-3">
                      {w.status === 'approved' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          सफल ({w.txnRef})
                        </span>
                      ) : w.status === 'rejected' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                          अस्वीकृत
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 animate-pulse">
                          पेंडिंग
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-1.5">
                      {w.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApproveWithdrawal(w.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                          >
                            अप्रूव
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectWithdrawal(w.id)}
                            className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold cursor-pointer"
                          >
                            अस्वीकार
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 6️⃣ WHATSAPP PAGE BUILDER & COMMUNITY HUB (ADMIN ONLY) */}
      {/* ======================================================== */}
      {activeTab === 'whatsapp_page' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-6 rounded-3xl bg-gradient-to-r from-[#25D366] via-emerald-600 to-teal-800 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black backdrop-blur-xs mb-2">
                <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                <span>WHATSAPP PAGE & BROADCAST BUILDER</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black">
                व्हाट्सएप पेज व ग्रुप ब्रॉडकास्ट क्रिएटर
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-2xl leading-relaxed">
                यहाँ से आप अपना आधिकारिक FME व्हाट्सएप लैंडिंग पेज, ग्रुप इनवाइट लिंक, और प्री-फिल्ड डायरेक्ट चैट लिंक्स डिजाइन और कस्टमाइज कर सकते हैं।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await copyToClipboard(`${getAppBaseUrl()}#whatsapp-community`);
                  setCopiedWaLink(true);
                  showToast('पेज लिंक कॉपी हुआ ✓', 'व्हाट्सएप लैंडिंग पेज लिंक क्लिपबोर्ड में कॉपी हो गया।', 'success');
                  setTimeout(() => setCopiedWaLink(false), 2000);
                }}
                className="py-2.5 px-4 rounded-xl bg-white text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md hover:bg-emerald-50 transition-all active:scale-95"
              >
                {copiedWaLink ? <Check className="w-4 h-4 text-emerald-700" /> : <ExternalLink className="w-4 h-4 text-slate-800" />}
                <span>{copiedWaLink ? 'लिंक कॉपी हुआ ✓' : 'पेज लिंक कॉपी करें'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 Cols: Configuration Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <Settings className="w-4 h-4 text-[#25D366]" />
                  <span>व्हाट्सएप पेज सेटिंग्स (Page Configuration)</span>
                </h3>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    व्हाट्सएप पेज का मुख्य शीर्षक (Page Title):
                  </label>
                  <input
                    type="text"
                    value={waPageTitle}
                    onChange={(e) => setWaPageTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      एडमिन बिजनेस व्हाट्सएप नंबर:
                    </label>
                    <input
                      type="text"
                      value={waNumber}
                      onChange={(e) => setWaNumber(e.target.value)}
                      placeholder="उदा. 918877490845"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      व्हाट्सएप ग्रुप / कम्युनिटी लिंक:
                    </label>
                    <input
                      type="text"
                      value={waGroupLink}
                      onChange={(e) => setWaGroupLink(e.target.value)}
                      placeholder="https://chat.whatsapp.com/..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ऑफर हेडलाइन / घोषणा संदेश (Offer Headline):
                  </label>
                  <input
                    type="text"
                    value={waAnnouncement}
                    onChange={(e) => setWaAnnouncement(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    डिफ़ॉल्ट वेलकम चैट संदेश (Pre-filled Chat Message):
                  </label>
                  <textarea
                    rows={3}
                    value={waWelcomeMsg}
                    onChange={(e) => setWaWelcomeMsg(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      showToast('सेटिंग्स सेव हो गईं!', 'व्हाट्सएप पेज कॉन्फ़िगरेशन अपडेट हो गया है।', 'success');
                    }}
                    className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                  >
                    <Save className="w-4 h-4" />
                    <span>व्हाट्सएप पेज सेटिंग्स सेव करें</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const broadcastCopy = `🔥 ${waPageTitle} 🔥\n\n${waAnnouncement}\n\n👉 ग्रुप जॉइन करें: ${waGroupLink}\n📲 सीधा एडमिन चैट: https://wa.me/${waNumber}?text=${encodeURIComponent(waWelcomeMsg)}`;
                      navigator.clipboard.writeText(broadcastCopy);
                      showToast('ब्रॉडकास्ट टेक्स्ट कॉपी हुआ ✓', 'पूरा ब्रॉडकास्ट संदेश कॉपी हो गया।', 'success');
                    }}
                    className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    <span>ब्रॉडकास्ट कॉपी</span>
                  </button>
                </div>
              </div>

              {/* 3-Plan Quick Chat Links Tester */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  <span>3-प्लान डायरेक्ट चैट लिंक्स (Instant Direct Links)</span>
                </h3>
                <p className="text-xs text-slate-500">
                  प्रत्येक प्लान के लिए कस्टम व्हाट्सएप लिंक जो यूज़र को सीधे विशिष्ट प्लान एक्टिवेशन मैसेज पर ले जाता है:
                </p>

                <div className="space-y-2">
                  {PLANS.map((p) => {
                    const planChatUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
                      `नमस्ते विकास कुमार, मुझे FME का ₹${p.price} (${p.name}) प्लान जॉइन करना है। कृपया पेमेंट QR व एक्टिवेशन विवरण दें।`
                    )}`;
                    return (
                      <div
                        key={p.id}
                        className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5"
                      >
                        <div>
                          <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span className="font-black text-emerald-600">₹{p.price}</span>
                            <span>{p.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">({p.directCommission} पेआउट)</span>
                          </div>
                          <div className="text-[10px] text-slate-500 truncate max-w-xs font-mono">
                            {planChatUrl}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(planChatUrl);
                              showToast('लिंक कॉपी हुआ ✓', `₹${p.price} का व्हाट्सएप लिंक कॉपी हो गया।`, 'success');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-100"
                          >
                            कॉपी
                          </button>
                          <a
                            href={planChatUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white text-[11px] font-bold flex items-center gap-1"
                          >
                            <span>टेस्ट करें</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Live Simulated Mobile Phone Preview */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-emerald-600" />
                <span>लाइव मोबाइल स्क्रीन प्रीव्यू (Visitor View)</span>
              </div>

              {/* Smartphone Frame */}
              <div className="mx-auto max-w-sm rounded-[36px] bg-slate-950 p-3.5 shadow-2xl border-4 border-slate-800">
                {/* Speaker notch */}
                <div className="w-24 h-4 bg-slate-900 rounded-full mx-auto mb-3" />

                {/* Simulated Screen Body */}
                <div className="rounded-[28px] bg-slate-900 text-white overflow-hidden border border-slate-800 p-4 space-y-4 min-h-[500px]">
                  {/* WhatsApp Brand Header */}
                  <div className="p-3 rounded-2xl bg-[#075E54] text-white flex items-center gap-2.5 shadow-sm">
                    <div className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5 fill-white text-[#075E54]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">{waPageTitle}</div>
                      <div className="text-[10px] text-emerald-200 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                        <span>Online · सुपर एडमिन विकास कुमार</span>
                      </div>
                    </div>
                  </div>

                  {/* Brand Luxury Emblem */}
                  <div className="flex justify-center py-2">
                    <FmeLogo variant="horizontal" size="sm" />
                  </div>

                  {/* Announcement Banner */}
                  <div className="p-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400/40 text-[11px] text-amber-200 text-center font-bold">
                    {waAnnouncement}
                  </div>

                  {/* Join Group Big Button */}
                  <a
                    href={waGroupLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>व्हाट्सएप ग्रुप से तुरंत जुड़ें</span>
                  </a>

                  {/* Quick Plan Direct Chat Options */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div className="text-[11px] font-bold text-slate-400 text-center">
                      सीधे प्लान चुनकर एडमिन से बात करें:
                    </div>

                    {PLANS.map((p) => (
                      <a
                        key={p.id}
                        href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                          `नमस्ते विकास कुमार, मुझे FME का ₹${p.price} (${p.name}) प्लान जॉइन करना है।`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 flex items-center justify-between text-xs transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-black text-amber-400">₹{p.price}</span>
                          <span className="text-white font-bold">{p.name}</span>
                        </div>
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          <span>चैट शुरू करें</span>
                          <ExternalLink className="w-3 h-3" />
                        </span>
                      </a>
                    ))}
                  </div>

                  <div className="text-[9px] text-slate-500 text-center pt-2">
                    100% भारत सरकार डायरेक्ट सेलिंग नियम अनुकूल · त्वरित पेआउट्स
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 7️⃣ BRAND LOGO STUDIO & PHONE UPLOAD TAB */}
      {/* ======================================================== */}
      {activeTab === 'logo_manager' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-amber-500/10 via-yellow-500/10 to-blue-500/10 dark:from-amber-950/30 dark:via-slate-900 dark:to-blue-950/30 border-2 border-amber-400 dark:border-amber-600/50 shadow-md">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shrink-0 shadow-md">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950">
                    एडमिन विशेष · मास्टर ब्रांडिंग
                  </span>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    आधिकारिक ब्रांड लोगो स्टूडियो (Phone Upload & Logo Switcher)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    अपने फोन या कंप्यूटर से नया लोगो अपलोड करें या नीचे दिए गए 3D आधिकारिक लोगो में से चुनें।
                  </p>
                </div>
              </div>

              {/* Current Active Logo Mini Badge */}
              <div className="p-2.5 px-4 rounded-2xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700/60 flex items-center gap-3 shadow-xs">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-400 shrink-0 bg-slate-950">
                  <img src={activeLogoSrc} alt="Active Logo" className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="text-[9px] uppercase font-bold text-slate-400">वर्तमान सक्रिय लोगो:</div>
                  <div className="text-xs font-black text-[#2874f0] dark:text-blue-400">
                    {customLogoFileUrl ? 'कस्टम फोन अपलोड लोगो' : selectedPresetId.toUpperCase()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 Columns: Upload From Phone & Preset Variations */}
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Phone / Device Gallery Upload Card */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Camera className="w-5 h-5 text-amber-500" />
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      1. फोन / गैलरी से अपना लोगो अपलोड करें
                    </h3>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    JPG, PNG, WEBP
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  यदि आपके पास अपना बनाया हुआ लोगो है, तो अपने फोन या कंप्यूटर से सीधे फोटो चुनें। सिस्टम इसे ऑटोमैटिक कंप्रेस करके पूरे ऐप पर लाइव लागू कर देगा।
                </p>

                {/* Hidden File Input */}
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadLogoFromPhone}
                  className="hidden"
                />

                {/* Upload Action Box */}
                <div
                  onClick={() => logoInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all ${
                    logoUploading
                      ? 'border-amber-400 bg-amber-50/50 dark:bg-amber-950/20'
                      : 'border-slate-300 dark:border-slate-700 hover:border-amber-400 hover:bg-amber-50/20'
                  }`}
                >
                  {logoUploading ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-3">
                      <div className="w-7 h-7 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-bold text-amber-600">
                        लोगो इमेज प्रोसेस व कंप्रेस हो रही है...
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 py-2 text-slate-600 dark:text-slate-400">
                      <div className="p-3.5 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300">
                        <Upload className="w-7 h-7" />
                      </div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        फोन से लोगो फोटो चुनने के लिए यहाँ टैप करें
                      </div>
                      <div className="text-xs text-slate-400">
                        कैमरा से फोटो लें या गैलरी से अपलोड करें
                      </div>
                    </div>
                  )}
                </div>

                {/* If custom logo is currently uploaded */}
                {customLogoFileUrl && (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-emerald-500 shrink-0 bg-slate-950">
                        <img src={customLogoFileUrl} alt="Custom Logo" className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>कस्टम फोन लोगो सक्रिय है!</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                          {logoFileName || 'custom_brand_logo.jpg'} ({logoFileSizeKb} KB)
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRemoveCustomLogo}
                      className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>हटाएं</span>
                    </button>
                  </div>
                )}
              </div>

              {/* 2. Choose from Official 3D Variations */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    2. आधिकारिक 3D FME लोगो में से चुनें (Official Preset Designs)
                  </h3>
                </div>
                <p className="text-xs text-slate-500">
                  FME के लिए विशेष रूप से डिज़ाइन किए गए 3D लक्ज़री लोगो। जिसे भी सक्रिय करना हो उसके नीचे बटन दबाएं:
                </p>

                <div className="space-y-3.5">
                  {FME_LOGO_OPTIONS.map((logo) => {
                    const isSelected = !customLogoFileUrl && selectedPresetId === logo.id;

                    return (
                      <div
                        key={logo.id}
                        className={`p-4 rounded-2xl border-2 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                          isSelected
                            ? 'border-amber-400 bg-amber-50/40 dark:bg-amber-950/20 shadow-md ring-2 ring-yellow-400/40'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-950 border border-amber-400/50 shadow-md shrink-0">
                            <img src={logo.image} alt={logo.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#ffe11b] text-slate-950">
                                {logo.tag}
                              </span>
                              {isSelected && (
                                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-500 text-white">
                                  ✓ सक्रिय
                                </span>
                              )}
                            </div>
                            <h4 className="text-sm font-black text-slate-900 dark:text-white mt-1">
                              {logo.name}
                            </h4>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                              {logo.desc}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectPresetLogo(logo.id, logo.name)}
                          className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-black shrink-0 transition-transform active:scale-95 cursor-pointer shadow-xs ${
                            isSelected
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#2874f0] hover:bg-blue-600 text-white'
                          }`}
                        >
                          {isSelected ? '✓ यह एक्टिव है' : 'यह लोगो सेट करें'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Live Device & Digital ID Card Previews */}
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-amber-500" />
                <span>लाइव सिस्टम प्रीव्यू (Live Real-Time Appearance)</span>
              </div>

              {/* 1. Header Preview */}
              <div className="p-4 rounded-3xl bg-[#2874f0] text-white shadow-lg space-y-2">
                <div className="text-[10px] uppercase font-bold text-blue-200">
                  वेबसाइट हेडर लुक (Flipkart Blue Navbar)
                </div>
                <div className="p-2.5 rounded-2xl bg-white/10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md ring-2 ring-yellow-400 shrink-0 bg-slate-950">
                    <img src={activeLogoSrc} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="font-black text-sm italic tracking-tight">FRESH MONEY EARN</div>
                    <div className="text-[10px] text-yellow-300 font-bold">Explore Plus | 3-Level Service</div>
                  </div>
                </div>
              </div>

              {/* 2. Digital ID Card Live Mock */}
              <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-950 via-yellow-900 to-slate-950 text-white shadow-xl border border-amber-400/60 relative overflow-hidden space-y-3">
                {/* Watermark in background */}
                <div className="absolute inset-0 flex items-center justify-center opacity-15 pointer-events-none">
                  <img src={activeLogoSrc} alt="" className="w-48 h-48 object-contain" />
                </div>

                <div className="relative z-10 flex items-center justify-between pb-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl overflow-hidden ring-2 ring-amber-400 shrink-0 bg-slate-950">
                      <img src={activeLogoSrc} alt="ID Logo" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-amber-300">FRESH MONEY EARN</div>
                      <div className="text-[9px] text-white/80">डिजिटल पहचान पत्र (ID CARD)</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                    👑 VIP CROWN
                  </span>
                </div>

                <div className="relative z-10 flex items-center gap-3 py-1">
                  <div className="w-14 h-14 rounded-xl bg-slate-800 ring-2 ring-amber-400 overflow-hidden shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-xs">
                    <div className="font-black text-white text-sm">विकास कुमार (Vikas Kumar)</div>
                    <div className="font-mono text-amber-300 font-bold">FME1000VK01</div>
                    <div className="text-[10px] text-emerald-400">✓ एक्टिव डिजिटल मेम्बर</div>
                  </div>
                </div>

                <div className="relative z-10 text-[10px] text-white/70 pt-2 border-t border-white/10 flex items-center justify-between">
                  <span>सुरक्षा सील & वाटरमार्क सक्रिय</span>
                  <div className="w-6 h-6 rounded-full overflow-hidden opacity-80 border border-amber-300 shrink-0">
                    <img src={activeLogoSrc} alt="Seal" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>

              {/* 3. Promotional Poster Banner Preview */}
              <div className="p-4 rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-900 text-white shadow-md relative overflow-hidden space-y-2 border border-emerald-400/50">
                <div className="text-[10px] uppercase font-bold text-emerald-200">
                  टेलीग्राम प्रमोशन पोस्टर लुक
                </div>
                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-black/40">
                  <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 ring-1 ring-amber-300 bg-slate-950">
                    <img src={activeLogoSrc} alt="Poster Logo" className="w-full h-full object-cover" />
                  </div>
                  <div className="text-xs">
                    <div className="font-black text-amber-300">FRESH MONEY EARN</div>
                    <div className="text-[10px] text-white/90">₹100, ₹500, ₹1000 डायरेक्ट इनकम</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🔍 LIGHTBOX MODAL: PAYMENT PROOF SCREENSHOT */}
      {viewingProof && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-lg w-full bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
              <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>{viewingProof.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setViewingProof(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto rounded-xl bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-2 border border-slate-200 dark:border-slate-800">
              <img
                src={viewingProof.url}
                alt="Payment Proof"
                className="max-h-full max-w-full rounded-lg object-contain shadow-sm"
              />
            </div>

            <div className="mt-4 flex gap-2">
              {viewingProof.user && viewingProof.user.planStatus === 'pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      handleActivate(viewingProof.user!.userId);
                      setViewingProof(null);
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-sm"
                  >
                    ✓ रसीद सही है — एक्टिवेट करें
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectingUser(viewingProof.user!);
                      setViewingProof(null);
                    }}
                    className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs cursor-pointer shadow-sm"
                  >
                    अस्वीकार करें
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setViewingProof(null)}
                className="py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold cursor-pointer"
              >
                बंद करें
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ⚠️ REJECT PAYMENT MODAL */}
      {rejectingUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-red-300 dark:border-red-900 space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>पेमेंट सत्यापन अस्वीकार करें</span>
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              यूज़र <strong>{rejectingUser.name} ({rejectingUser.userId})</strong> का पेमेंट अस्वीकृत होने पर उन्हें कारण सहित नोटिफिकेशन भेजा जाएगा:
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                अस्वीकृति का कारण:
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRejectingUser(null)}
                className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
              >
                रद्द करें
              </button>
              <button
                type="button"
                onClick={handleRejectConfirm}
                className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                अस्वीकृत करें व सूचित करें
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✏️ EDIT USER MODAL (FULL PROFILE PIC, DATA & BALANCES CONTROL) */}
      {editingUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Edit className="w-4 h-4 text-indigo-600" />
                <span>यूज़र प्रोफाइल व फोटो एडिट: {editingUser.userId}</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1 cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveUserEdit} className="space-y-4 text-xs">
              {/* Profile Photo Upload & Avatar Picker Section */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-indigo-600" />
                    <span>प्रोफाइल फोटो (Profile Picture)</span>
                  </span>
                  {editFields.profilePic && (
                    <button
                      type="button"
                      onClick={() => setEditFields({ ...editFields, profilePic: '' })}
                      className="text-[11px] font-bold text-red-500 hover:text-red-700 cursor-pointer"
                    >
                      फोटो हटाएं
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Photo Preview with Selected Frame */}
                  <div className="relative shrink-0">
                    <div
                      className={`w-18 h-18 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 border-2 ${
                        editFields.avatarFrame === 'crown_gold'
                          ? 'border-amber-400 ring-3 ring-amber-300'
                          : editFields.avatarFrame === 'platinum_diamond'
                          ? 'border-cyan-400 ring-3 ring-cyan-300'
                          : editFields.avatarFrame === 'cyber_emerald'
                          ? 'border-emerald-400 ring-3 ring-emerald-300'
                          : editFields.avatarFrame === 'silver_classic'
                          ? 'border-slate-400 ring-3 ring-slate-300'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {editFields.profilePic ? (
                        <img
                          src={editFields.profilePic}
                          alt="Profile Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-black text-xl text-slate-400 bg-slate-100 dark:bg-slate-800">
                          {editFields.name ? editFields.name.charAt(0).toUpperCase() : '?'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Upload Controls */}
                  <div className="flex-1 space-y-2 w-full">
                    <input
                      ref={editUserPicInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setEditUserUploadingPic(true);
                        try {
                          const res = await compressImageFile(file, 400, 0.85);
                          setEditFields((prev) => ({ ...prev, profilePic: res.dataUrl }));
                          showToast('फोटो लोड हुई!', 'फोटो कंप्रेस होकर तैयार है।', 'info');
                        } catch (err: any) {
                          showToast('त्रुटि', err?.message || 'फोटो प्रोसेस नहीं हो सकी', 'error');
                        } finally {
                          setEditUserUploadingPic(false);
                          if (e.target) e.target.value = '';
                        }
                      }}
                    />

                    <button
                      type="button"
                      disabled={editUserUploadingPic}
                      onClick={() => editUserPicInputRef.current?.click()}
                      className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer shadow-xs inline-flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{editUserUploadingPic ? 'कंप्रेस हो रही है...' : 'गैलरी / फोन से फोटो अपलोड करें'}</span>
                    </button>

                    <input
                      type="text"
                      placeholder="या डायरेक्ट इमेज URL दर्ज करें..."
                      value={editFields.profilePic || ''}
                      onChange={(e) => setEditFields({ ...editFields, profilePic: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                    />
                  </div>
                </div>

                {/* 6 Preset Avatars */}
                <div>
                  <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
                    या नीचे दिए गए 6 डिफॉल्ट अवतारों में से चुनें:
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces',
                      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces',
                      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces',
                      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces',
                      'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop&crop=faces',
                      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=faces',
                    ].map((avatarUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setEditFields({ ...editFields, profilePic: avatarUrl })}
                        className={`w-full aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                          editFields.profilePic === avatarUrl
                            ? 'border-indigo-600 ring-2 ring-indigo-400 scale-105'
                            : 'border-transparent hover:border-slate-300'
                        }`}
                      >
                        <img src={avatarUrl} alt={`Avatar ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Avatar Frame Selector */}
                <div>
                  <span className="block text-[11px] font-bold text-slate-500 mb-1">
                    अवतार फ्रेम (Badge Frame):
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                    {[
                      { id: 'none', label: 'सादा' },
                      { id: 'crown_gold', label: '👑 गोल्ड क्राउन' },
                      { id: 'platinum_diamond', label: '💎 डायमंड' },
                      { id: 'cyber_emerald', label: '⚡ एमेरल्ड' },
                      { id: 'silver_classic', label: '🥈 क्लासिक' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setEditFields({ ...editFields, avatarFrame: f.id as any })}
                        className={`py-1 px-1.5 rounded-lg text-[10px] font-bold border cursor-pointer text-center ${
                          (editFields.avatarFrame || 'none') === f.id
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Editable User Data Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    FME यूजर ID:
                  </label>
                  <input
                    type="text"
                    value={editFields.userId || ''}
                    onChange={(e) => setEditFields({ ...editFields, userId: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    यूज़र का लॉगिन पासवर्ड:
                  </label>
                  <input
                    type="text"
                    value={editFields.password || ''}
                    onChange={(e) => setEditFields({ ...editFields, password: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    पूरा नाम (Full Name):
                  </label>
                  <input
                    type="text"
                    value={editFields.name || ''}
                    onChange={(e) => setEditFields({ ...editFields, name: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    यूजरनेम:
                  </label>
                  <input
                    type="text"
                    value={editFields.username || ''}
                    onChange={(e) => setEditFields({ ...editFields, username: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    WhatsApp / मोबाइल नंबर:
                  </label>
                  <input
                    type="text"
                    value={editFields.whatsapp || ''}
                    onChange={(e) => setEditFields({ ...editFields, whatsapp: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    ईमेल आईडी:
                  </label>
                  <input
                    type="email"
                    value={editFields.email || ''}
                    onChange={(e) => setEditFields({ ...editFields, email: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    UPI ID (विथड्रॉल के लिए):
                  </label>
                  <input
                    type="text"
                    value={editFields.upiId || ''}
                    onChange={(e) => setEditFields({ ...editFields, upiId: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    UPI खाताधारक नाम:
                  </label>
                  <input
                    type="text"
                    value={editFields.upiName || ''}
                    onChange={(e) => setEditFields({ ...editFields, upiName: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    स्पॉन्सर FME ID:
                  </label>
                  <input
                    type="text"
                    value={editFields.sponsorId || ''}
                    onChange={(e) => setEditFields({ ...editFields, sponsorId: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    रोल (Role):
                  </label>
                  <select
                    value={editFields.role || 'user'}
                    onChange={(e) => setEditFields({ ...editFields, role: e.target.value as any })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  >
                    <option value="user">साधारण सदस्य (User)</option>
                    <option value="admin">अधिकृत एडमिन (Admin)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    चुना गया प्लान (₹):
                  </label>
                  <select
                    value={editFields.plan || '500'}
                    onChange={(e) => setEditFields({ ...editFields, plan: e.target.value as PlanType })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  >
                    <option value="100">₹100 नॉर्मल</option>
                    <option value="500">₹500 प्लेटिनम</option>
                    <option value="1000">₹1000 रॉयल क्राउन VIP</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    अकाउंट स्थिति:
                  </label>
                  <select
                    value={editFields.planStatus || 'pending'}
                    onChange={(e) => setEditFields({ ...editFields, planStatus: e.target.value as any })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  >
                    <option value="active">सक्रिय (Active)</option>
                    <option value="pending">सत्यापन बाकी (Pending)</option>
                    <option value="rejected">अस्वीकृत (Rejected)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    वॉलेट बैलेंस (देय शेष राशि ₹):
                  </label>
                  <input
                    type="number"
                    value={editFields.walletBalance ?? 0}
                    onChange={(e) => setEditFields({ ...editFields, walletBalance: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-amber-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    कुल कमाया (Total Earned ₹):
                  </label>
                  <input
                    type="number"
                    value={editFields.totalEarned ?? 0}
                    onChange={(e) => setEditFields({ ...editFields, totalEarned: Number(e.target.value) })}
                    className="w-full p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-emerald-600"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 font-bold cursor-pointer hover:bg-slate-100"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black cursor-pointer shadow-md inline-flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>अपडेट व फोटो सेव करें</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 📄 USER DETAILS MODAL (REGISTRATION FORM INSPECTION) */}
      {selectedUserForDetails && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-lg w-full bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>पंजीकरण फॉर्म विवरण: {selectedUserForDetails.name}</span>
              </h3>
              <button
                type="button"
                onClick={() => setSelectedUserForDetails(null)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">FME यूज़र ID:</span>
                <span className="font-mono font-bold">{selectedUserForDetails.userId}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">यूजरनेम:</span>
                <span className="font-bold">@{selectedUserForDetails.username}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">WhatsApp नंबर:</span>
                <span className="font-bold">{selectedUserForDetails.whatsapp}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">ईमेल:</span>
                <span className="font-bold">{selectedUserForDetails.email}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">UPI ID:</span>
                <span className="font-mono font-bold">{selectedUserForDetails.upiId}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">UPI खाताधारक नाम:</span>
                <span className="font-bold">{selectedUserForDetails.upiName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">स्पॉन्सर FME ID:</span>
                <span className="font-mono font-bold">{selectedUserForDetails.sponsorId}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">चुना गया प्लान:</span>
                <span className="font-black text-emerald-600">₹{selectedUserForDetails.plan}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">रजिस्ट्रेशन तिथि:</span>
                <span>{formatExactDateTime(selectedUserForDetails.createdAt)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedUserForDetails(null)}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-xs cursor-pointer"
            >
              बंद करें
            </button>
          </div>
        </div>
      )}

      {/* 🔍 REGISTERED USER INSPECTOR MODAL (FORM REVIEW, PAYMENT VERIFY & ACTIVITY LOG) */}
      {inspectingUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-2xl w-full bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    पंजीकरण समीक्षा व पेमेंट सत्यापन
                  </h3>
                  <div className="text-xs text-slate-500">
                    {inspectingUser.name} ({inspectingUser.userId})
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingUser(null)}
                className="p-1 cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Applicant Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">FME यूज़र ID:</span>
                <span className="font-mono font-black text-slate-900 dark:text-white">{inspectingUser.userId}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">जॉइनिंग दिनांक व सटीक समय:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{formatExactDateTime(inspectingUser.createdAt)}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">WhatsApp / फोन:</span>
                <span className="font-bold text-slate-900 dark:text-white">{inspectingUser.whatsapp}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">ईमेल आईडी:</span>
                <span className="font-bold text-slate-900 dark:text-white">{inspectingUser.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">UPI ID:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{inspectingUser.upiId}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">UPI खाताधारक नाम:</span>
                <span className="font-bold text-slate-900 dark:text-white">{inspectingUser.upiName || inspectingUser.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">स्पॉन्सर ID:</span>
                <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{inspectingUser.sponsorId || 'FME_ADMIN'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">प्लान राशि:</span>
                <span className="font-mono font-black text-emerald-600 text-sm">₹{inspectingUser.plan}</span>
              </div>
            </div>

            {/* Payment Verification Proof Screenshot Section */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-[#2874f0]" />
                  <span>पेमेंट सत्यापन स्क्रीनशॉट (Payment Proof)</span>
                </span>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    inspectingUser.planStatus === 'active'
                      ? 'bg-emerald-100 text-emerald-800'
                      : inspectingUser.planStatus === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {inspectingUser.planStatus === 'active' ? 'स्वीकृत व सक्रिय ✓' : inspectingUser.planStatus === 'rejected' ? 'अस्वीकृत ✗' : 'सत्यापन बाकी (Pending)'}
                </span>
              </div>

              {inspectingUser.paymentProof ? (
                <div
                  className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950 max-h-64 flex items-center justify-center cursor-pointer"
                  onClick={() =>
                    setViewingProof({
                      url: inspectingUser.paymentProof!,
                      title: `पेमेंट प्रूफ: ${inspectingUser.name} (${inspectingUser.userId})`,
                      user: inspectingUser,
                    })
                  }
                >
                  <img
                    src={inspectingUser.paymentProof}
                    alt="Payment Proof"
                    className="max-h-64 w-auto object-contain hover:scale-105 transition-transform"
                  />
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-center text-xs text-slate-500">
                  सीधा एडमिन अप्रूवल या स्क्रीनशॉट उपलब्ध नहीं है।
                </div>
              )}

              {/* Quick Actions if Pending */}
              {inspectingUser.planStatus === 'pending' && (
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleActivate(inspectingUser.userId);
                      setInspectingUser(null);
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs cursor-pointer shadow-md inline-flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>स्वीकार करें व कमीशन जोड़ें (Approve)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectingUser(inspectingUser);
                      setInspectingUser(null);
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-xs cursor-pointer shadow-md inline-flex items-center justify-center gap-1.5"
                  >
                    <X className="w-4 h-4" />
                    <span>अस्वीकार करें (Reject)</span>
                  </button>
                </div>
              )}
            </div>

            {/* Chronological Activity Log History */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <History className="w-4 h-4 text-indigo-600" />
                <span>यूज़र की सभी गतिविधियों का वास्तविक इतिहास (Activity History)</span>
              </h4>

              <div className="max-h-48 overflow-y-auto space-y-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50 dark:bg-slate-800/40 text-xs">
                {inspectingUserActivities.length > 0 ? (
                  inspectingUserActivities.map((act) => (
                    <div
                      key={act.id}
                      className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-slate-800 dark:text-slate-200">{act.details}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{act.action}</div>
                      </div>
                      <div className="font-mono text-[10px] text-slate-500 whitespace-nowrap">
                        {formatExactDateTime(act.timestamp)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-slate-400 text-xs">
                    रजिस्ट्रेशन के अलावा कोई अतिरिक्त गतिविधि दर्ज नहीं है।
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setInspectingUser(null)}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-xs cursor-pointer"
            >
              बंद करें
            </button>
          </div>
        </div>
      )}

      {/* 📖 USER SPECIFIC PASSBOOK MODAL */}
      {selectedPassbookUser && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-2xl w-full bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    व्यक्तिगत पासबुक व हिसाब-किताब
                  </h3>
                  <div className="text-xs text-slate-500">
                    {selectedPassbookUser.name} ({selectedPassbookUser.userId})
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPassbookUser(null)}
                className="p-1 cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Quick 3 Balances Card */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                <div className="text-[10px] font-bold text-emerald-700">कुल कमीशन कमाया</div>
                <div className="text-base font-black text-emerald-600 font-mono">
                  ₹{(selectedPassbookUser.totalEarned || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                <div className="text-[10px] font-bold text-blue-700">कुल विथड्रॉ किया</div>
                <div className="text-base font-black text-blue-600 font-mono">
                  ₹{(selectedPassbookUser.totalWithdrawn || 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800">
                <div className="text-[10px] font-black text-amber-800">शुद्ध देय वॉलेट शेष</div>
                <div className="text-base font-black text-amber-700 font-mono">
                  ₹{(selectedPassbookUser.walletBalance || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* User Transactions Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center justify-between">
                <span>लेन-देन विवरण (Statement)</span>
                <span className="text-[11px] font-normal text-slate-500 font-mono">
                  जॉइनिंग: {formatExactDateTime(selectedPassbookUser.createdAt)}
                </span>
              </h4>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs min-w-[500px]">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-2.5">सटीक दिनांक-समय</th>
                      <th className="p-2.5">प्रकार</th>
                      <th className="p-2.5 text-right">राशि</th>
                      <th className="p-2.5">विवरण</th>
                      <th className="p-2.5 text-center">स्थिति</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {userSpecificTxns.length > 0 ? (
                      userSpecificTxns.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                          <td className="p-2.5 font-mono text-[10px] text-slate-500 whitespace-nowrap">
                            {formatExactDateTime(t.createdAt)}
                          </td>
                          <td className="p-2.5">
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                              {t.type}
                            </span>
                          </td>
                          <td className="p-2.5 text-right font-mono font-black">
                            <span className={t.amount > 0 ? 'text-emerald-600' : 'text-red-600'}>
                              {t.amount > 0 ? '+' : '-'} ₹{Math.abs(t.amount)}
                            </span>
                          </td>
                          <td className="p-2.5 text-[11px] text-slate-700 dark:text-slate-300">
                            {t.description}
                          </td>
                          <td className="p-2.5 text-center">
                            <span className="text-[10px] font-bold text-emerald-600">✓ सफल</span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-slate-400 text-xs">
                          इस यूज़र का अभी कोई लेन-देन दर्ज नहीं है।
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedPassbookUser(null)}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-xs cursor-pointer"
            >
              बंद करें
            </button>
          </div>
        </div>
      )}

      {/* 👥 DOWNLINE NETWORK TREE MODAL */}
      {(selectedUserForDownline || selectedUserDownlineTree) && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
            {(() => {
              const u = selectedUserForDownline || selectedUserDownlineTree!;
              return (
                <>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <GitBranch className="w-4 h-4 text-indigo-600" />
                      <span>डाउनलाइन टीम: {u.name} ({u.userId})</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUserForDownline(null);
                        setSelectedUserDownlineTree(null);
                      }}
                      className="p-1 cursor-pointer"
                    >
                      <X className="w-5 h-5 text-slate-400" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs flex justify-between items-center">
                      <span className="font-bold">डायरेक्ट रिक्रूट्स (LEVEL 1): </span>
                      <span className="font-mono font-bold text-emerald-600">
                        {users.filter((rec) => rec.sponsorId === u.userId).length} सदस्य
                      </span>
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-2">
                      {users
                        .filter((rec) => rec.sponsorId === u.userId)
                        .map((rec) => (
                          <div
                            key={rec.userId}
                            className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex justify-between items-center text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white">{rec.name}</div>
                              <div className="font-mono text-slate-500 text-[11px] flex items-center gap-1">
                                <span>{rec.userId} · ₹{rec.plan}</span>
                                <span>· {formatExactDateTime(rec.createdAt)}</span>
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                rec.planStatus === 'active'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {rec.planStatus === 'active' ? 'सक्रिय ✓' : 'पेंडिंग'}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUserForDownline(null);
                      setSelectedUserDownlineTree(null);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-xs cursor-pointer"
                  >
                    बंद करें
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* 🖼️ SLIDER LIVE PREVIEW MODAL */}
      {showSliderLivePreview && (
        <HomePopupSliderModal
          isOpen={showSliderLivePreview}
          onClose={() => setShowSliderLivePreview(false)}
          config={sliderConfig}
        />
      )}
    </div>
  );
};
