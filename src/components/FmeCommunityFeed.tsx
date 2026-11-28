import React, { useState, useEffect } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Image,
  Video,
  Link2,
  Send,
  Pin,
  Sparkles,
  TrendingUp,
  Award,
  Users,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Trash2,
  ShieldCheck,
  ChevronDown,
  UserPlus,
} from 'lucide-react';
import { SocialPost, SocialComment, UserProfile, PlanType } from '../types';
import {
  getSocialPosts,
  createSocialPost,
  toggleLikePost,
  addPostComment,
  deleteSocialPost,
} from '../services/fmeService';
import { useToast } from './Toast';
import { buildReferralLink, getAppBaseUrl, copyToClipboard } from '../utils/urlHelpers';

interface FmeCommunityFeedProps {
  currentUser: UserProfile;
  onOpenMessengerWithUser?: (targetUserId: string) => void;
  onOpenJoinWithSponsor?: (sponsorId: string) => void;
}

export const FmeCommunityFeed: React.FC<FmeCommunityFeedProps> = ({
  currentUser,
  onOpenMessengerWithUser,
  onOpenJoinWithSponsor,
}) => {
  const { showToast } = useToast();
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // New Post Form state
  const [content, setContent] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkDesc, setLinkDesc] = useState('');
  const [postCategory, setPostCategory] = useState<'general' | 'payout' | 'announcement' | 'motivation'>('general');
  const [attachType, setAttachType] = useState<'none' | 'photo' | 'video' | 'link'>('none');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Expanded comments per post
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await getSocialPosts();
      setPosts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !photoUrl && !videoUrl && !linkUrl) {
      showToast('सूचना', 'कृपया पोस्ट में कुछ टेक्स्ट या मीडिया जोड़ें।', 'info');
      return;
    }

    try {
      setIsSubmitting(true);
      const newPost = await createSocialPost({
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorFmeId: currentUser.userId,
        authorProfilePic: currentUser.profilePic,
        authorPlan: currentUser.plan,
        authorIncomeModel: currentUser.incomeModel,
        content: content.trim(),
        photoUrl: photoUrl.trim() || undefined,
        videoUrl: videoUrl.trim() || undefined,
        linkUrl: linkUrl.trim() || undefined,
        linkTitle: linkTitle.trim() || (linkUrl ? 'FRESH MONEY EARN रेफरल लिंक' : undefined),
        linkDesc: linkDesc.trim() || (linkUrl ? 'मेरे रेफरल से जुड़ें और घर बैठे कमाई शुरू करें।' : undefined),
        category: postCategory,
      });

      setPosts((prev) => [newPost, ...prev]);
      setContent('');
      setPhotoUrl('');
      setVideoUrl('');
      setLinkUrl('');
      setLinkTitle('');
      setLinkDesc('');
      setAttachType('none');
      showToast('सफलता! 🎉', 'आपकी पोस्ट कम्युनिटी में पब्लिश हो गई है।', 'success');
    } catch (err) {
      showToast('त्रुटि', 'पोस्ट शेयर करने में समस्या आई।', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2.5 * 1024 * 1024) {
      showToast('फ़ाइल बड़ी है', 'कृपया 2.5MB से छोटा फोटो चुनें।', 'info');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoUrl(reader.result as string);
      setAttachType('photo');
      showToast('फोटो चुना गया', 'पोस्ट में फोटो जोड़ दिया गया है।', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleInsertMyReferral = () => {
    const refLink = buildReferralLink(currentUser.userId);
    setLinkUrl(refLink);
    setLinkTitle(`${currentUser.name} (ID: ${currentUser.userId}) के साथ FME जॉइन करें`);
    setLinkDesc(`100% वेरिफाइड इंडियन इनकम सिस्टम। तुरंत UPI विड्रॉल और 24/7 सपोर्ट।`);
    setAttachType('link');
    if (!content.trim()) {
      setContent(`नमस्ते साथियों! 🇮🇳 मैंने FRESH MONEY EARN से जुड़कर अपनी कमाई शुरू कर दी है। आप भी मेरी टीम में शामिल हों और मिलकर कमाएं! नीचे दिए लिंक पर क्लिक करके जॉइन करें:`);
    }
    showToast('रेफरल लिंक अटैच हुआ', 'आपका पर्सनल रेफरल कार्ड तैयार है!', 'success');
  };

  const handleToggleLike = async (postId: string) => {
    try {
      const res = await toggleLikePost(postId, currentUser.userId);
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId) {
            const newLikes = res.liked
              ? [...p.likes, currentUser.userId]
              : p.likes.filter((id) => id !== currentUser.userId);
            return { ...p, likes: newLikes };
          }
          return p;
        })
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddComment = async (postId: string) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;

    try {
      setSubmittingComment((prev) => ({ ...prev, [postId]: true }));
      const newComment = await addPostComment(postId, {
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorFmeId: currentUser.userId,
        authorProfilePic: currentUser.profilePic,
        content: text,
      });

      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId) {
            return { ...p, comments: [...p.comments, newComment] };
          }
          return p;
        })
      );

      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    } catch (e) {
      showToast('त्रुटि', 'कमेंट करने में समस्या आई।', 'error');
    } finally {
      setSubmittingComment((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm('क्या आप सचमुच यह पोस्ट हटाना चाहते हैं?')) return;
    try {
      const ok = await deleteSocialPost(postId, currentUser.userId);
      if (ok) {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
        showToast('हटाया गया', 'पोस्ट सफलतापुर्वक डिलीट कर दी गई।', 'info');
      }
    } catch (e) {
      showToast('त्रुटि', 'पोस्ट हटाने में समस्या आई।', 'error');
    }
  };

  const handleSharePost = async (post: SocialPost) => {
    const shareText = `🇮🇳 FRESH MONEY EARN कम्युनिटी पोस्ट:\n\n${post.authorName} (ID: ${post.authorFmeId}):\n"${post.content.substring(0, 150)}..."\n\nप्लेटफॉर्म देखें: ${getAppBaseUrl()}`;

    await copyToClipboard(shareText);
    showToast('लिंक कॉपी हुआ! 📋', 'पोस्ट टेक्स्ट और लिंक क्लिपबोर्ड पर कॉपी हो गया।', 'success');

    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, '_blank');
  };

  // Helper for YouTube embed
  const getYouTubeEmbedUrl = (url?: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const filteredPosts = posts.filter((p) => {
    if (filterCategory === 'all') return true;
    if (filterCategory === 'payout') return p.category === 'payout';
    if (filterCategory === 'announcement') return p.category === 'announcement' || p.pinned;
    if (filterCategory === 'video') return !!p.videoUrl;
    if (filterCategory === 'my') return p.authorFmeId === currentUser.userId || p.authorId === currentUser.id;
    return true;
  });

  return (
    <div className="w-full max-w-full space-y-4">
      {/* Community Header Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-linear-to-r from-orange-600 via-sky-700 to-emerald-700 text-white shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-950/35 pointer-events-none" />
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xl">🌐</span>
              <h2 className="text-base sm:text-xl font-black tracking-tight text-white">
                FME सोशल कम्युनिटी & फ़ीड
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-slate-950/50 border border-white/25 text-[10px] font-black uppercase tracking-wider text-yellow-300">
                लाइव फ़ीड
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white font-semibold max-w-xl leading-relaxed">
              अपने कमाई के स्क्रीनशॉट, रेफरल लिंक और वीडियो शेयर करें, नए दोस्तों से जुड़ें और 1-on-1 मैसेंजर चैट करें।
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="px-3 py-1.5 rounded-2xl bg-slate-950/55 backdrop-blur-md border border-white/25 text-center">
              <span className="text-[10px] text-white/95 block uppercase font-bold">एक्टिव मेंबर्स</span>
              <span className="text-xs sm:text-sm font-black text-amber-300">1,240+ ऑनलाइन</span>
            </div>
          </div>
        </div>
      </div>

      {/* Facebook-style "Create Post" Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-start gap-3">
          <img
            src={currentUser.profilePic}
            alt={currentUser.name}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-orange-500 shadow-xs shrink-0"
          />
          <div className="flex-1 min-w-0">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`${currentUser.name.split(' ')[0]} जी, आज क्या कमाई हुई या क्या शेयर करना चाहते हैं?`}
              rows={3}
              className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm text-slate-950 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#2874f0] resize-none"
            />
          </div>
        </div>

        {/* Media Preview Box if attached */}
        {attachType === 'photo' && photoUrl && (
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-60 bg-black/5">
            <img src={photoUrl} alt="Attached Preview" className="w-full h-auto max-h-60 object-contain mx-auto" />
            <button
              type="button"
              onClick={() => {
                setPhotoUrl('');
                setAttachType('none');
              }}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 text-white hover:bg-red-600 text-xs transition-colors"
            >
              ✕ हटाएँ
            </button>
          </div>
        )}

        {attachType === 'video' && (
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Video className="w-4 h-4 text-rose-500" />
              <span>YouTube या वीडियो का सीधा लिंक पेस्ट करें:</span>
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#2874f0]"
            />
          </div>
        )}

        {attachType === 'link' && (
          <div className="p-3 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1">
                <Link2 className="w-4 h-4 text-blue-600" />
                <span>शेयर किया जाने वाला लिंक कार्ड</span>
              </span>
              <button
                type="button"
                onClick={handleInsertMyReferral}
                className="text-[10px] font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
              >
                ⚡ मेरा रेफरल लिंक डालें
              </button>
            </div>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={linkTitle}
              onChange={(e) => setLinkTitle(e.target.value)}
              placeholder="लिंक का शीर्षक (Title)"
              className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
            />
          </div>
        )}

        {/* Action Toolbar & Submit */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
            {/* Photo Attachment Button */}
            <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold cursor-pointer transition-colors">
              <Image className="w-4 h-4 shrink-0" />
              <span>फोटो/स्क्रीनशॉट</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            {/* Video Attachment Button */}
            <button
              type="button"
              onClick={() => setAttachType(attachType === 'video' ? 'none' : 'video')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                attachType === 'video'
                  ? 'bg-rose-100 dark:bg-rose-950/50 text-rose-600'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 text-rose-600 dark:text-rose-400'
              }`}
            >
              <Video className="w-4 h-4 shrink-0" />
              <span>वीडियो</span>
            </button>

            {/* Referral / Link Attachment */}
            <button
              type="button"
              onClick={handleInsertMyReferral}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-blue-600 dark:text-blue-400 text-xs font-bold cursor-pointer transition-colors"
            >
              <Link2 className="w-4 h-4 shrink-0" />
              <span>रेफरल कार्ड</span>
            </button>

            {/* Category selector */}
            <select
              value={postCategory}
              onChange={(e) => setPostCategory(e.target.value as any)}
              className="px-2 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 border-none focus:outline-hidden cursor-pointer"
            >
              <option value="general">🌐 सामान्य पोस्ट</option>
              <option value="payout">💰 कमाई प्रूफ (Payout)</option>
              <option value="motivation">🔥 प्रेरणा / टिप्स</option>
              {currentUser.role === 'admin' && <option value="announcement">📢 आधिकारिक घोषणा</option>}
            </select>
          </div>

          <button
            type="button"
            onClick={handleCreatePost}
            disabled={isSubmitting || (!content.trim() && !photoUrl && !videoUrl && !linkUrl)}
            className="btn-tiranga text-xs font-black px-5 py-2 rounded-2xl flex items-center gap-1.5 shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'पब्लिश हो रहा...' : 'पोस्ट शेयर करें'}</span>
          </button>
        </div>
      </div>

      {/* Feed Filter Chips */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
        {[
          { id: 'all', label: '🌐 सभी पोस्ट' },
          { id: 'payout', label: '💰 कमाई प्रूफ' },
          { id: 'announcement', label: '📢 घोषणाएँ' },
          { id: 'video', label: '🎥 वीडियो' },
          { id: 'my', label: '👤 मेरी पोस्ट' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterCategory(tab.id)}
            className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap cursor-pointer transition-all ${
              filterCategory === tab.id
                ? 'bg-[#2874f0] text-white shadow-md'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-2">
            <span className="text-3xl">📭</span>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              इस केटेगरी में अभी कोई पोस्ट नहीं है
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              आप पहली पोस्ट शेयर करके अपनी टीम और दोस्तों को प्रेरित कर सकते हैं!
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => {
            const isLiked = post.likes.includes(currentUser.userId);
            const isMyPost = post.authorFmeId === currentUser.userId || post.authorId === currentUser.id;
            const commentsOpen = !!expandedComments[post.id];
            const ytEmbedUrl = getYouTubeEmbedUrl(post.videoUrl);

            return (
              <div
                key={post.id}
                className={`bg-white dark:bg-slate-900 border rounded-3xl p-4 sm:p-5 shadow-xs transition-all space-y-3.5 ${
                  post.pinned
                    ? 'border-amber-400/60 dark:border-amber-500/40 bg-amber-500/5'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Pinned Ribbon if applicable */}
                {post.pinned && (
                  <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-600 dark:text-amber-400 bg-amber-100/80 dark:bg-amber-950/50 px-3 py-1 rounded-full w-fit">
                    <Pin className="w-3.5 h-3.5 rotate-45" />
                    <span>📌 एडमिन द्वारा पिन की गई खास पोस्ट</span>
                  </div>
                )}

                {/* Post Author Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={post.authorProfilePic}
                      alt={post.authorName}
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-emerald-500 shadow-xs shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                          {post.authorName}
                        </h4>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-black uppercase bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                          {post.authorFmeId}
                        </span>
                        {post.authorPlan && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300">
                            {post.authorPlan === '1000' ? 'क्राउन गोल्ड' : post.authorPlan === '500' ? 'प्लैटिनम' : 'सिल्वर'}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-slate-700 dark:text-slate-300 font-medium">
                        {new Date(post.createdAt).toLocaleDateString('hi-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {/* Quick Messenger Chat trigger if not own post */}
                    {!isMyPost && onOpenMessengerWithUser && (
                      <button
                        type="button"
                        onClick={() => onOpenMessengerWithUser(post.authorFmeId)}
                        title="मैसेंजर में चैट करें"
                        className="px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 hover:bg-blue-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">मैसेज</span>
                      </button>
                    )}

                    {/* Delete post for author or admin */}
                    {(isMyPost || currentUser.role === 'admin') && (
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post.id)}
                        title="पोस्ट डिलीट करें"
                        className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Post Text Content */}
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line font-medium break-words">
                  {post.content}
                </p>

                {/* Media: Photo */}
                {post.photoUrl && (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-96 bg-black/5">
                    <img
                      src={post.photoUrl}
                      alt="Post Attachment"
                      className="w-full h-auto max-h-96 object-contain mx-auto"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Media: YouTube or Video */}
                {ytEmbedUrl && (
                  <div className="rounded-2xl overflow-hidden aspect-video border border-slate-200 dark:border-slate-800 shadow-sm bg-black">
                    <iframe
                      src={ytEmbedUrl}
                      title="Post Video"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}

                {/* Media: Rich Referral Card or Link Preview */}
                {post.linkUrl && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] font-black uppercase tracking-wider text-orange-600 dark:text-orange-400 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" />
                        <span>FME इनवाइट & जॉइनिंग लिंक</span>
                      </span>
                      <h5 className="text-xs font-black text-slate-900 dark:text-white truncate">
                        {post.linkTitle || post.linkUrl}
                      </h5>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-1 font-medium">
                        {post.linkDesc || post.linkUrl}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                      {onOpenJoinWithSponsor && (
                        <button
                          type="button"
                          onClick={() => onOpenJoinWithSponsor(post.authorFmeId)}
                          className="btn-tiranga-green text-xs font-black px-3.5 py-1.5 rounded-xl shadow-xs cursor-pointer flex-1 sm:flex-none text-center"
                        >
                          साथ में जॉइन करें
                        </button>
                      )}
                      <a
                        href={post.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-700 dark:text-slate-200 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Likes / Comments Count Summary */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-700 dark:text-slate-300 font-semibold">
                  <div className="flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center text-[9px] shadow-xs">
                      ❤️
                    </span>
                    <span className="font-bold">{post.likes.length} लाइक्स</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span>{post.comments.length} कमेंट्स</span>
                  </div>
                </div>

                {/* Facebook Action Bar */}
                <div className="grid grid-cols-3 gap-1 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                  {/* Like Button */}
                  <button
                    type="button"
                    onClick={() => handleToggleLike(post.id)}
                    className={`py-2 rounded-xl flex items-center justify-center gap-1.5 font-bold cursor-pointer transition-all ${
                      isLiked
                        ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/40'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                    <span>{isLiked ? 'पसंद आया' : 'लाइक'}</span>
                  </button>

                  {/* Comment Toggle */}
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedComments((prev) => ({
                        ...prev,
                        [post.id]: !prev[post.id],
                      }))
                    }
                    className="py-2 rounded-xl flex items-center justify-center gap-1.5 font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>कमेंट</span>
                  </button>

                  {/* Share Button */}
                  <button
                    type="button"
                    onClick={() => handleSharePost(post)}
                    className="py-2 rounded-xl flex items-center justify-center gap-1.5 font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>शेयर करें</span>
                  </button>
                </div>

                {/* Comments Section */}
                {commentsOpen && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    {/* Add Comment Input */}
                    <div className="flex items-center gap-2">
                      <img
                        src={currentUser.profilePic}
                        alt={currentUser.name}
                        className="w-7 h-7 rounded-full object-cover shrink-0"
                      />
                      <div className="flex-1 flex items-center gap-1">
                        <input
                          type="text"
                          value={commentInputs[post.id] || ''}
                          onChange={(e) =>
                            setCommentInputs((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleAddComment(post.id);
                          }}
                          placeholder="अपनी राय या बधाई लिखें..."
                          className="flex-1 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#2874f0]"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddComment(post.id)}
                          disabled={submittingComment[post.id] || !(commentInputs[post.id] || '').trim()}
                          className="p-1.5 rounded-full bg-[#2874f0] text-white hover:bg-blue-600 disabled:opacity-50 cursor-pointer transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Comments List */}
                    {post.comments.length > 0 && (
                      <div className="space-y-2 pl-2">
                        {post.comments.map((cmt) => (
                          <div key={cmt.id} className="flex items-start gap-2 text-xs">
                            <img
                              src={cmt.authorProfilePic}
                              alt={cmt.authorName}
                              className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                            />
                            <div className="flex-1 bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-2xl rounded-tl-xs border border-slate-200 dark:border-slate-700/60">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-slate-900 dark:text-white text-[11px]">
                                  {cmt.authorName}
                                </span>
                                <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium">
                                  {new Date(cmt.createdAt).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="text-slate-800 dark:text-slate-200 text-[11px] mt-0.5 font-medium">
                                {cmt.content}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
