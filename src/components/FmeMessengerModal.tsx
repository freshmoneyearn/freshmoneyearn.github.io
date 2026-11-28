import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Send,
  Image,
  Video,
  Link2,
  CheckCheck,
  Phone,
  MessageSquare,
  Users,
  Search,
  ArrowLeft,
  ShieldCheck,
  Award,
  Sparkles,
  ExternalLink,
  DollarSign,
  Maximize2,
} from 'lucide-react';
import { ChatMessage, UserProfile, PlanType } from '../types';
import {
  getConversationMessages,
  sendChatMessage,
  getUserConversations,
  getUserFriends,
  markConversationAsRead,
  getAllUsers,
} from '../services/fmeService';
import { useToast } from './Toast';
import { buildReferralLink } from '../utils/urlHelpers';

interface FmeMessengerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  initialTargetUserId?: string; // e.g. FME_ADMIN or FME2041
}

export const FmeMessengerModal: React.FC<FmeMessengerModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  initialTargetUserId,
}) => {
  const { showToast } = useToast();
  const [conversations, setConversations] = useState<
    {
      partnerId: string;
      partnerName: string;
      partnerPic: string;
      partnerPlan?: PlanType;
      partnerRole: string;
      lastMessage: string;
      lastTimestamp: string;
      unreadCount: number;
    }[]
  >([]);
  const [activePartnerId, setActivePartnerId] = useState<string>(initialTargetUserId || 'FME_ADMIN');
  const [activePartner, setActivePartner] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');

  // Mobile navigation state: show sidebar list or active conversation
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('chat');

  // Attachment states
  const [attachModalOpen, setAttachModalOpen] = useState(false);
  const [attachType, setAttachType] = useState<'image' | 'video' | 'link' | 'payment_proof'>('image');
  const [attachUrl, setAttachUrl] = useState('');
  const [attachTitle, setAttachTitle] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync initial target user
  useEffect(() => {
    if (initialTargetUserId) {
      setActivePartnerId(initialTargetUserId);
      setMobileView('chat');
    }
  }, [initialTargetUserId]);

  // Load conversations list and active messages
  useEffect(() => {
    if (isOpen) {
      loadConversations();
      const interval = setInterval(loadConversations, 5000);
      return () => clearInterval(interval);
    }
  }, [isOpen, currentUser.userId]);

  useEffect(() => {
    if (isOpen && activePartnerId) {
      loadPartnerInfo();
      loadActiveMessages();
      markConversationAsRead(currentUser.userId, activePartnerId);
      const interval = setInterval(loadActiveMessages, 4000);
      return () => clearInterval(interval);
    }
  }, [isOpen, activePartnerId, currentUser.userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const list = await getUserConversations(currentUser.userId);
      setConversations(list);
    } catch (e) {
      console.error(e);
    }
  };

  const loadPartnerInfo = async () => {
    try {
      const users = await getAllUsers();
      const p = users.find((u) => u.userId === activePartnerId || u.id === activePartnerId);
      if (p) {
        setActivePartner(p);
      } else if (activePartnerId === 'FME_ADMIN') {
        const adminUser = users.find((u) => u.role === 'admin');
        if (adminUser) setActivePartner(adminUser);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadActiveMessages = async () => {
    try {
      const msgs = await getConversationMessages(currentUser.userId, activePartnerId);
      setMessages(msgs);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (customAttachment?: {
    type: 'image' | 'video' | 'link' | 'payment_proof';
    url: string;
    title?: string;
  }) => {
    const text = inputText.trim();
    if (!text && !customAttachment && !attachUrl) return;

    setSending(true);
    setInputText('');

    const attachmentPayload = customAttachment || (attachUrl ? {
      type: attachType,
      url: attachUrl.trim(),
      title: attachTitle.trim() || undefined,
    } : undefined);

    // Clear modal attachment state
    setAttachUrl('');
    setAttachTitle('');
    setAttachModalOpen(false);

    try {
      const sent = await sendChatMessage({
        fromUserId: currentUser.userId,
        toUserId: activePartnerId,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        message: text,
        attachmentType: attachmentPayload?.type,
        attachmentUrl: attachmentPayload?.url,
        attachmentTitle: attachmentPayload?.title,
      });

      setMessages((prev) => [...prev, sent]);
      loadConversations();

      // Automated auto-reply if chatting with Admin for first time
      if (activePartnerId === 'FME_ADMIN' && text.length > 5 && messages.length <= 2) {
        setTimeout(async () => {
          const autoReply = await sendChatMessage({
            fromUserId: 'FME_ADMIN',
            toUserId: currentUser.userId,
            senderName: 'विकास कुमार (सुपर एडमिन)',
            senderRole: 'admin',
            message: `नमस्ते ${currentUser.name}! आपका संदेश प्राप्त हुआ। मैं शीघ्र ही उत्तर दूंगा। यदि कोई तत्काल सहायता चाहिए तो आप हमें कॉल या WhatsApp भी कर सकते हैं।`,
          });
          setMessages((prev) => [...prev, autoReply]);
          loadConversations();
        }, 1500);
      }
    } catch (e) {
      showToast('त्रुटि', 'संदेश भेजने में समस्या आई।', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2.5 * 1024 * 1024) {
      showToast('फ़ाइल बड़ी है', 'कृपया 2.5MB से छोटा फोटो चुनें।', 'info');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAttachUrl(reader.result as string);
      setAttachType('image');
      setAttachModalOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleShareReferralCard = () => {
    const refLink = buildReferralLink(currentUser.userId);
    handleSendMessage({
      type: 'link',
      url: refLink,
      title: `🇮🇳 ${currentUser.name} का ऑफिशियल FME इनविटेशन लिंक`,
    });
    showToast('रेफरल शेयर हुआ', 'आपका पर्सनल रेफरल कार्ड मैसेंजर में भेज दिया गया है!', 'success');
  };

  const handleSelectConversation = (partnerId: string) => {
    setActivePartnerId(partnerId);
    setMobileView('chat');
  };

  if (!isOpen) return null;

  const filteredConversations = conversations.filter((c) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return c.partnerName.toLowerCase().includes(q) || c.partnerId.toLowerCase().includes(q);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row h-[90vh] max-h-[700px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ==================================================== */}
        {/* LEFT COLUMN: Facebook Messenger Chats List */}
        {/* ==================================================== */}
        <div
          className={`w-full md:w-80 shrink-0 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50 dark:bg-slate-950/40 ${
            mobileView === 'chat' ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Header */}
          <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">💬</span>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                FME मैसेंजर इनबॉक्स
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="md:hidden p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search box */}
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-800/80">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="दोस्त या एडमिन खोजें..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                कोई बातचीत नहीं मिली
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isSelected = activePartnerId === c.partnerId;
                return (
                  <button
                    key={c.partnerId}
                    type="button"
                    onClick={() => handleSelectConversation(c.partnerId)}
                    className={`w-full p-3 text-left flex items-center gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-l-4 border-[#2874f0]'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={c.partnerPic}
                        alt={c.partnerName}
                        className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 shadow-2xs"
                      />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">
                          {c.partnerName}
                        </h4>
                        <span className="text-[9px] text-slate-400 shrink-0">
                          {new Date(c.lastTimestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {c.lastMessage || 'बातचीत शुरू करें'}
                      </p>
                    </div>

                    {c.unreadCount > 0 && (
                      <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {c.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ==================================================== */}
        {/* RIGHT COLUMN: Active Messenger Chat Window */}
        {/* ==================================================== */}
        <div
          className={`flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900 ${
            mobileView === 'list' ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Active Partner Header */}
          <div className="px-4 py-3 bg-[#2874f0] text-white flex items-center justify-between shrink-0 shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Mobile Back Button */}
              <button
                type="button"
                onClick={() => setMobileView('list')}
                className="md:hidden p-1.5 -ml-1 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="relative shrink-0">
                <img
                  src={
                    activePartner?.profilePic ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
                  }
                  alt={activePartner?.name || 'Chat Partner'}
                  className="w-9 h-9 rounded-full object-cover border-2 border-white/60 shadow-xs"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#2874f0] rounded-full" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-xs sm:text-sm font-black truncate">
                    {activePartner?.name || (activePartnerId === 'FME_ADMIN' ? 'विकास कुमार (सुपर एडमिन)' : activePartnerId)}
                  </h3>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-white/20 text-white">
                    {activePartner?.userId || activePartnerId}
                  </span>
                </div>
                <p className="text-[10px] text-blue-100 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
                  <span>ऑनलाइन • 1-on-1 सुरक्षित मैसेंजर</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {activePartner?.whatsapp && (
                <a
                  href={`https://wa.me/91${activePartner.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  title="WhatsApp पर बात करें"
                  className="p-2 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-colors shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-3 bg-slate-50 dark:bg-slate-950/70 text-xs">
            {/* Encryption notice */}
            <div className="p-2.5 rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-center space-y-0.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-black text-blue-900 dark:text-blue-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% प्राइवेट और सुरक्षित चैट</span>
              </span>
              <p className="text-[10px] text-slate-500">
                यह बातचीत केवल आपके और {activePartner?.name || activePartnerId} के बीच सुरक्षित है।
              </p>
            </div>

            {messages.map((m) => {
              const isMe = m.fromUserId === currentUser.userId;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
                >
                  <span className="text-[10px] text-slate-400 px-1 font-semibold">
                    {isMe ? 'आप' : m.senderName}
                  </span>

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-2xl text-xs leading-relaxed shadow-2xs whitespace-pre-line space-y-2 ${
                      isMe
                        ? 'bg-[#2874f0] text-white rounded-br-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-bl-xs'
                    }`}
                  >
                    {/* Message text */}
                    {m.message && <p>{m.message}</p>}

                    {/* Attachment: Image */}
                    {m.attachmentType === 'image' && m.attachmentUrl && (
                      <div className="rounded-xl overflow-hidden border border-white/20 max-h-60 bg-black/10">
                        <img
                          src={m.attachmentUrl}
                          alt="Attachment"
                          onClick={() => setPreviewImage(m.attachmentUrl || null)}
                          className="w-full h-auto max-h-60 object-contain cursor-pointer hover:opacity-95"
                        />
                      </div>
                    )}

                    {/* Attachment: Payment Proof */}
                    {m.attachmentType === 'payment_proof' && (
                      <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                        <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-300 flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>{m.attachmentTitle || 'पेमेंट/विड्रॉल स्क्रीनशॉट'}</span>
                        </span>
                        {m.attachmentUrl && (
                          <img
                            src={m.attachmentUrl}
                            alt="Payment Proof"
                            onClick={() => setPreviewImage(m.attachmentUrl || null)}
                            className="w-full h-auto max-h-48 rounded-lg object-contain cursor-pointer"
                          />
                        )}
                      </div>
                    )}

                    {/* Attachment: Video link */}
                    {m.attachmentType === 'video' && m.attachmentUrl && (
                      <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-1">
                        <span className="text-[10px] font-black uppercase text-rose-600 dark:text-rose-400 flex items-center gap-1">
                          <Video className="w-3.5 h-3.5" />
                          <span>{m.attachmentTitle || 'वीडियो लिंक'}</span>
                        </span>
                        <a
                          href={m.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-blue-600 dark:text-blue-300 underline block truncate"
                        >
                          {m.attachmentUrl}
                        </a>
                      </div>
                    )}

                    {/* Attachment: Referral or Web Link */}
                    {m.attachmentType === 'link' && m.attachmentUrl && (
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1 text-slate-900 dark:text-white">
                        <span className="text-[10px] font-black uppercase text-amber-700 dark:text-amber-400 flex items-center gap-1">
                          <Award className="w-3.5 h-3.5" />
                          <span>{m.attachmentTitle || 'रेफरल लिंक कार्ड'}</span>
                        </span>
                        <a
                          href={m.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-tiranga-green text-[10px] font-black px-2.5 py-1 rounded-lg block text-center shadow-xs"
                        >
                          लिंक खोलें / जॉइन करें
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-[9px] text-slate-400 px-1">
                    <span>
                      {new Date(m.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {isMe && <CheckCheck className="w-3 h-3 text-blue-500" />}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Shortcuts Toolbar */}
          <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 text-xs">
            {/* Photo upload */}
            <label className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-emerald-50 text-[11px] font-bold cursor-pointer transition-colors shrink-0">
              <Image className="w-3.5 h-3.5 text-emerald-500" />
              <span>फोटो भेजें</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            {/* Video link */}
            <button
              type="button"
              onClick={() => {
                setAttachType('video');
                setAttachModalOpen(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-rose-50 text-[11px] font-bold cursor-pointer transition-colors shrink-0"
            >
              <Video className="w-3.5 h-3.5 text-rose-500" />
              <span>वीडियो लिंक</span>
            </button>

            {/* Share Referral Link Card */}
            <button
              type="button"
              onClick={handleShareReferralCard}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 hover:bg-blue-50 text-[11px] font-bold cursor-pointer transition-colors shrink-0"
            >
              <Link2 className="w-3.5 h-3.5 text-blue-600" />
              <span>मेरा रेफरल भेजें</span>
            </button>

            {/* Payout Proof Button */}
            <button
              type="button"
              onClick={() => {
                setAttachType('payment_proof');
                setAttachModalOpen(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-300 hover:bg-amber-50 text-[11px] font-bold cursor-pointer transition-colors shrink-0"
            >
              <DollarSign className="w-3.5 h-3.5 text-amber-500" />
              <span>पेमेंट प्रूफ</span>
            </button>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="मैसेज लिखें..."
              className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm focus:ring-2 focus:ring-[#2874f0] focus:outline-hidden"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || sending}
              className="btn-tiranga p-2.5 rounded-2xl active:scale-95 text-xs font-black cursor-pointer transition-all disabled:opacity-50 shadow-sm flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Attachment Input Modal Popup */}
      {attachModalOpen && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-3 bg-black/70 animate-fade-in"
          onClick={() => setAttachModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                {attachType === 'image' && <Image className="w-4 h-4 text-emerald-500" />}
                {attachType === 'video' && <Video className="w-4 h-4 text-rose-500" />}
                {attachType === 'payment_proof' && <DollarSign className="w-4 h-4 text-amber-500" />}
                {attachType === 'link' && <Link2 className="w-4 h-4 text-blue-500" />}
                <span>
                  {attachType === 'image'
                    ? 'फोटो अटैच करें'
                    : attachType === 'video'
                    ? 'वीडियो लिंक शेयर करें'
                    : attachType === 'payment_proof'
                    ? 'पेमेंट/विड्रॉल प्रूफ'
                    : 'लिंक शेयर करें'}
                </span>
              </h4>
              <button
                type="button"
                onClick={() => setAttachModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                {attachType === 'image' || attachType === 'payment_proof'
                  ? 'फोटो URL या अपलोड किया गया स्क्रीनशॉट'
                  : 'URL / लिंक'}
              </label>
              <input
                type="text"
                value={attachUrl}
                onChange={(e) => setAttachUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />

              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block pt-1">
                शीर्षक / विवरण (Optional)
              </label>
              <input
                type="text"
                value={attachTitle}
                onChange={(e) => setAttachTitle(e.target.value)}
                placeholder="जैसे: ₹1,000 विड्रॉल प्रूफ"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAttachModalOpen(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                रद्द करें
              </button>

              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={!attachUrl.trim()}
                className="btn-tiranga text-xs font-black px-4 py-2 rounded-xl disabled:opacity-50"
              >
                संदेश में भेजें
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center p-3 bg-black/90 animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-2xl max-h-[90vh] p-2" onClick={(e) => e.stopPropagation()}>
            <img
              src={previewImage}
              alt="Zoomed"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain mx-auto shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/80 text-white hover:bg-red-600"
            >
              ✕ बंद करें
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
