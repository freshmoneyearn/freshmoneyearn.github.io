import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  UserCheck,
  UserX,
  Search,
  MessageSquare,
  ShieldCheck,
  Check,
  X,
  Clock,
  Sparkles,
  Award,
} from 'lucide-react';
import { UserProfile, FriendRequest, PlanType } from '../types';
import {
  getUserFriends,
  getFriendRequests,
  sendFriendRequest,
  respondToFriendRequest,
  removeFriend,
  getMembersDirectory,
} from '../services/fmeService';
import { useToast } from './Toast';

interface FmeFriendsNetworkProps {
  currentUser: UserProfile;
  onOpenMessengerWithUser: (targetUserId: string) => void;
}

export const FmeFriendsNetwork: React.FC<FmeFriendsNetworkProps> = ({
  currentUser,
  onOpenMessengerWithUser,
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'discover'>('friends');
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [incomingReqs, setIncomingReqs] = useState<FriendRequest[]>([]);
  const [outgoingReqs, setOutgoingReqs] = useState<FriendRequest[]>([]);
  const [directory, setDirectory] = useState<
    { user: UserProfile; friendshipStatus: 'friend' | 'pending_sent' | 'pending_received' | 'none'; requestId?: string }[]
  >([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentUser.userId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [friendsList, reqs, dir] = await Promise.all([
        getUserFriends(currentUser.userId),
        getFriendRequests(currentUser.userId),
        getMembersDirectory(currentUser.userId, searchQuery),
      ]);
      setFriends(friendsList);
      setIncomingReqs(reqs.incoming);
      setOutgoingReqs(reqs.outgoing);
      setDirectory(dir);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (targetUser: UserProfile) => {
    try {
      await sendFriendRequest(currentUser, targetUser);
      showToast('अनुरोध भेजा गया! 🤝', `${targetUser.name} को फ्रेंड रिक्वेस्ट भेज दी गई है।`, 'success');
      loadData();
    } catch (e) {
      showToast('त्रुटि', 'अनुरोध भेजने में समस्या आई।', 'error');
    }
  };

  const handleRespondRequest = async (requestId: string, status: 'accepted' | 'rejected', userName: string) => {
    try {
      await respondToFriendRequest(requestId, status, currentUser.userId);
      if (status === 'accepted') {
        showToast('बधाई हो! 🎉', `अब आप और ${userName} दोस्त हैं। आप मैसेंजर में चैट कर सकते हैं।`, 'success');
      } else {
        showToast('अनुरोध अस्वीकार', 'फ्रेंड रिक्वेस्ट हटा दी गई।', 'info');
      }
      loadData();
    } catch (e) {
      showToast('त्रुटि', 'अनुरोध प्रोसेस करने में समस्या आई।', 'error');
    }
  };

  const handleRemoveFriend = async (friend: UserProfile) => {
    if (!window.confirm(`क्या आप ${friend.name} को अपनी फ्रेंड लिस्ट से हटाना चाहते हैं?`)) return;
    try {
      await removeFriend(currentUser.userId, friend.userId);
      showToast('हटाया गया', `${friend.name} फ्रेंड लिस्ट से हट गए हैं।`, 'info');
      loadData();
    } catch (e) {
      showToast('त्रुटि', 'समस्या आई।', 'error');
    }
  };

  const filteredDirectory = directory.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.user.name.toLowerCase().includes(q) ||
      item.user.userId.toLowerCase().includes(q) ||
      item.user.username.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full max-w-full space-y-4">
      {/* Header Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-sky-600 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xl">👥</span>
              <h2 className="text-base sm:text-xl font-black tracking-tight drop-shadow-xs">
                FME दोस्त & सोशल नेटवर्किंग
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-blue-100 font-medium max-w-xl leading-relaxed">
              नए मेंबर्स को फ्रेंड बनाएं, टीम बनाएं और 1-on-1 मैसेंजर में पर्सनल चैट व फोटो शेयर करें।
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/20 text-center">
              <span className="text-[10px] text-white/80 block uppercase font-bold">मेरे दोस्त</span>
              <span className="text-xs sm:text-sm font-black text-amber-300">{friends.length} जुड़े हैं</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 sm:gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 overflow-x-auto no-scrollbar text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('friends')}
          className={`flex-1 py-2 px-3 rounded-xl font-black flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
            activeTab === 'friends'
              ? 'bg-white dark:bg-slate-900 text-[#2874f0] shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>मेरे दोस्त ({friends.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`flex-1 py-2 px-3 rounded-xl font-black flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all relative ${
            activeTab === 'requests'
              ? 'bg-white dark:bg-slate-900 text-[#2874f0] shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <UserPlus className="w-4 h-4 shrink-0" />
          <span>अनुरोध</span>
          {incomingReqs.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
              {incomingReqs.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('discover')}
          className={`flex-1 py-2 px-3 rounded-xl font-black flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
            activeTab === 'discover'
              ? 'bg-white dark:bg-slate-900 text-[#2874f0] shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
          }`}
        >
          <Search className="w-4 h-4 shrink-0" />
          <span>नए दोस्त खोजें</span>
        </button>
      </div>

      {/* TAB 1: My Friends */}
      {activeTab === 'friends' && (
        <div className="space-y-3">
          {friends.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-2">
              <span className="text-3xl">👥</span>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                अभी आपकी फ्रेंड लिस्ट में कोई नहीं है
              </h4>
              <p className="text-xs text-slate-500">
                "नए दोस्त खोजें" टैब पर जाएं और FME मेंबर्स को फ्रेंड रिक्वेस्ट भेजें!
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('discover')}
                className="btn-tiranga text-xs font-bold px-4 py-2 rounded-xl inline-block mt-2"
              >
                मेंबर्स खोजें
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {friends.map((friend) => (
                <div
                  key={friend.userId}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shadow-xs hover:border-blue-400/50 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={friend.profilePic}
                        alt={friend.name}
                        className="w-11 h-11 rounded-full object-cover border-2 border-emerald-500 shadow-xs"
                      />
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                          {friend.name}
                        </h4>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-black uppercase bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                          {friend.userId}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                        <span>{friend.plan === '1000' ? 'क्राउन गोल्ड' : friend.plan === '500' ? 'प्लैटिनम' : 'सिल्वर'}</span>
                        <span>•</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">ऑनलाइन</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenMessengerWithUser(friend.userId)}
                      className="btn-tiranga text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-xs cursor-pointer active:scale-95"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>चैट</span>
                    </button>

                    {friend.userId !== 'FME_ADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveFriend(friend)}
                        title="फ्रेंड से हटाएँ"
                        className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Friend Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
            <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-blue-600" />
              <span>आए हुए फ्रेंड रिक्वेस्ट ({incomingReqs.length})</span>
            </h3>

            {incomingReqs.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">कोई नया फ्रेंड रिक्वेस्ट पेंडिंग नहीं है।</p>
            ) : (
              <div className="space-y-2.5">
                {incomingReqs.map((req) => (
                  <div
                    key={req.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={req.fromUserProfilePic}
                        alt={req.fromUserName}
                        className="w-10 h-10 rounded-full object-cover border-2 border-orange-500 shadow-xs shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                          {req.fromUserName}
                        </h4>
                        <span className="text-[10px] text-slate-500">ID: {req.fromUserFmeId}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleRespondRequest(req.id, 'accepted', req.fromUserName)}
                        className="btn-tiranga-green text-xs font-black px-3.5 py-1.5 rounded-xl flex items-center gap-1 shadow-xs cursor-pointer active:scale-95 flex-1 sm:flex-none justify-center"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>स्वीकार करें</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRespondRequest(req.id, 'rejected', req.fromUserName)}
                        className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-red-100 hover:text-red-700 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors flex-1 sm:flex-none justify-center"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>अस्वीकार</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Outgoing Requests */}
          {outgoingReqs.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <span>आपके द्वारा भेजे गए अनुरोध ({outgoingReqs.length})</span>
              </h3>

              <div className="space-y-2">
                {outgoingReqs.map((req) => (
                  <div
                    key={req.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{req.toUserName}</span>
                      <span className="text-slate-400 text-[10px] ml-2">ID: {req.toUserId}</span>
                    </div>
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full">
                      ⏳ पेंडिंग
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Discover New Members & Add Friends */}
      {activeTab === 'discover' && (
        <div className="space-y-4">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="नाम, FME ID या यूज़रनेम से मेंबर्स खोजें..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#2874f0] shadow-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredDirectory.map(({ user, friendshipStatus, requestId }) => (
              <div
                key={user.userId}
                className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={user.profilePic}
                    alt={user.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-blue-500 shadow-xs shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                      {user.name}
                    </h4>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-500 flex-wrap">
                      <span className="font-bold text-blue-600 dark:text-blue-400">{user.userId}</span>
                      <span>•</span>
                      <span>{user.plan === '1000' ? 'क्राउन गोल्ड' : user.plan === '500' ? 'प्लैटिनम' : 'सिल्वर'}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {friendshipStatus === 'friend' ? (
                    <button
                      type="button"
                      onClick={() => onOpenMessengerWithUser(user.userId)}
                      className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>मैसेज</span>
                    </button>
                  ) : friendshipStatus === 'pending_sent' ? (
                    <span className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 text-xs font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>भेज दिया</span>
                    </span>
                  ) : friendshipStatus === 'pending_received' ? (
                    <button
                      type="button"
                      onClick={() => requestId && handleRespondRequest(requestId, 'accepted', user.name)}
                      className="btn-tiranga-green text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>स्वीकारें</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSendRequest(user)}
                      className="btn-tiranga text-xs font-black px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-xs cursor-pointer active:scale-95"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>फ्रेंड बनाएं</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
