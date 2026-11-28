import { LeaderboardMember, PlanType, UserProfile } from '../types';

export interface TopEarner {
  rank: number;
  name: string;
  userId: string;
  username: string;
  planName: string;
  planAmount: number;
  totalEarnings: number;
  referrals: number;
  state: string;
  avatarBg: string;
  profilePic: string;
  badge: string;
  joinedDaysAgo: number;
}

export const ALL_TIME_TOP_EARNERS: TopEarner[] = [
  {
    rank: 1,
    name: 'राहुल शर्मा',
    userId: 'FME5000RS01',
    username: 'rahul_sharma_top',
    planName: 'डायमंड वेल्थ',
    planAmount: 5000,
    totalEarnings: 68450,
    referrals: 154,
    state: 'लखनऊ, उत्तर प्रदेश',
    avatarBg: 'from-amber-400 to-yellow-600',
    profilePic: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    badge: '👑 क्राउन लीडर',
    joinedDaysAgo: 42,
  },
  {
    rank: 2,
    name: 'अमित कुमार वर्मा',
    userId: 'FME3000AV02',
    username: 'amit_verma_top',
    planName: 'प्लैटिनम किंग',
    planAmount: 3000,
    totalEarnings: 47800,
    referrals: 112,
    state: 'पटना, बिहार',
    avatarBg: 'from-slate-300 to-slate-500',
    profilePic: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=200&q=80',
    badge: '🥈 प्लैटिनम चैंपियन',
    joinedDaysAgo: 35,
  },
  {
    rank: 3,
    name: 'पूजा सिंह',
    userId: 'FME2000PS01',
    username: 'pooja_singh_top',
    planName: 'गोल्ड सुप्रीम',
    planAmount: 2000,
    totalEarnings: 33600,
    referrals: 87,
    state: 'जयपुर, राजस्थान',
    avatarBg: 'from-amber-600 to-amber-800',
    profilePic: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    badge: '🥉 गोल्ड मास्टर',
    joinedDaysAgo: 28,
  },
  {
    rank: 4,
    name: 'विकास पटेल',
    userId: 'FME1000VP03',
    username: 'vikas_patel_top',
    planName: 'सिल्वर प्रो',
    planAmount: 1000,
    totalEarnings: 24200,
    referrals: 63,
    state: 'अहमदाबाद, गुजरात',
    avatarBg: 'from-emerald-400 to-teal-600',
    profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    badge: '⭐ स्टार अर्नर',
    joinedDaysAgo: 21,
  },
  {
    rank: 5,
    name: 'नेहा गुप्ता',
    userId: 'FME1000NG02',
    username: 'neha_gupta_top',
    planName: 'सिल्वर प्रो',
    planAmount: 1000,
    totalEarnings: 19850,
    referrals: 51,
    state: 'भोपाल, मध्य प्रदेश',
    avatarBg: 'from-purple-400 to-indigo-600',
    profilePic: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    badge: '⭐ स्टार अर्नर',
    joinedDaysAgo: 19,
  },
  {
    rank: 6,
    name: 'राजवीर सिंह यादव',
    userId: 'FME500RY04',
    username: 'rajveer_yadav_top',
    planName: 'ब्रॉन्ज प्लस',
    planAmount: 500,
    totalEarnings: 15400,
    referrals: 44,
    state: 'वाराणसी, उत्तर प्रदेश',
    avatarBg: 'from-blue-400 to-blue-600',
    profilePic: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    badge: '🔥 राइजिंग स्टार',
    joinedDaysAgo: 16,
  },
  {
    rank: 7,
    name: 'सुरेश कुमार नायक',
    userId: 'FME500SN01',
    username: 'suresh_nayak_top',
    planName: 'ब्रॉन्ज प्लस',
    planAmount: 500,
    totalEarnings: 12900,
    referrals: 38,
    state: 'रांची, झारखंड',
    avatarBg: 'from-cyan-400 to-sky-600',
    profilePic: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    badge: '🔥 राइजिंग स्टार',
    joinedDaysAgo: 14,
  },
  {
    rank: 8,
    name: 'प्रिया मुखर्जी',
    userId: 'FME300PM05',
    username: 'priya_mukherjee_top',
    planName: 'स्टार्टर बूस्ट',
    planAmount: 300,
    totalEarnings: 9750,
    referrals: 31,
    state: 'कोलकाता, पश्चिम बंगाल',
    avatarBg: 'from-rose-400 to-pink-600',
    profilePic: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    badge: '⚡ सुपर एक्टिव',
    joinedDaysAgo: 11,
  },
  {
    rank: 9,
    name: 'मोहम्मद इरफ़ान',
    userId: 'FME100MI09',
    username: 'mohammad_irfan_top',
    planName: 'बेसिक एंट्री',
    planAmount: 100,
    totalEarnings: 7420,
    referrals: 26,
    state: 'हैदराबाद, तेलंगाना',
    avatarBg: 'from-orange-400 to-amber-600',
    profilePic: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    badge: '⚡ सुपर एक्टिव',
    joinedDaysAgo: 9,
  },
  {
    rank: 10,
    name: 'मनिंदर संधू',
    userId: 'FME2000MS02',
    username: 'maninder_sandhu_top',
    planName: 'गोल्ड सुप्रीम',
    planAmount: 2000,
    totalEarnings: 6850,
    referrals: 22,
    state: 'लुधियाना, पंजाब',
    avatarBg: 'from-lime-400 to-emerald-600',
    profilePic: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    badge: '🎯 कंसिस्टेंट',
    joinedDaysAgo: 7,
  },
];

export function topEarnerToPublicProfile(earner: TopEarner): UserProfile {
  const mappedPlan: PlanType =
    earner.planAmount >= 1000 ? '1000' : earner.planAmount >= 500 ? '500' : '100';
  const joinedDate = new Date(Date.now() - earner.joinedDaysAgo * 86400000).toISOString();

  return {
    id: `top-earner-${earner.userId.toLowerCase()}`,
    userId: earner.userId,
    username: earner.username,
    name: `${earner.name} (${earner.state})`,
    email: `${earner.username}@freshmoneyearn.in`,
    whatsapp: `98765${String(10000 + earner.rank * 111).slice(0, 5)}`,
    telegram: `@${earner.username}`,
    upiId: `${earner.username}@upi`,
    upiName: earner.name,
    sponsorId: 'FME_ADMIN',
    sponsorName: 'विकास कुमार (FME सुपर एडमिन)',
    plan: mappedPlan,
    planStatus: 'active',
    incomeModel: 'direct',
    role: 'user',
    profilePic: earner.profilePic,
    avatarFrame:
      earner.planAmount >= 1000
        ? 'crown_gold'
        : earner.planAmount >= 500
        ? 'platinum_diamond'
        : 'cyber_emerald',
    cardPrivacy: {
      isPublic: true,
      maskPhone: true,
      maskEmail: true,
      maskUpi: true,
    },
    walletBalance: Math.round(earner.totalEarnings * 0.25),
    totalEarned: earner.totalEarnings,
    totalWithdrawn: Math.round(earner.totalEarnings * 0.75),
    directReferralCount: earner.referrals,
    directReferralIncome: Math.round(earner.totalEarnings * 0.65),
    level1Count: earner.referrals,
    level2Count: Math.round(earner.referrals * 1.4),
    level3Count: Math.round(earner.referrals * 2.1),
    level1Income: Math.round(earner.totalEarnings * 0.6),
    level2Income: Math.round(earner.totalEarnings * 0.25),
    level3Income: Math.round(earner.totalEarnings * 0.15),
    createdAt: joinedDate,
  };
}

export function leaderboardHeroToPublicProfile(hero: LeaderboardMember): UserProfile {
  return {
    id: `leaderboard-${hero.userId.toLowerCase()}`,
    userId: hero.userId,
    username: hero.username,
    name: hero.name,
    email: `${hero.username}@freshmoneyearn.in`,
    whatsapp: `98760${String(10000 + hero.rank * 222).slice(0, 5)}`,
    telegram: `@${hero.username}`,
    upiId: `${hero.username}@upi`,
    upiName: hero.name,
    sponsorId: 'FME_ADMIN',
    sponsorName: 'विकास कुमार (FME सुपर एडमिन)',
    plan: hero.plan,
    planStatus: 'active',
    incomeModel: 'direct',
    role: 'user',
    profilePic: hero.profilePic,
    avatarFrame: hero.avatarFrame || 'platinum_diamond',
    cardPrivacy: {
      isPublic: true,
      maskPhone: true,
      maskEmail: true,
      maskUpi: true,
    },
    walletBalance: Math.round(hero.totalEarned * 0.25),
    totalEarned: hero.totalEarned,
    totalWithdrawn: Math.round(hero.totalEarned * 0.75),
    directReferralCount: hero.directReferrals,
    directReferralIncome: hero.directReferralIncome,
    level1Count: hero.directReferrals,
    level2Count: Math.max(0, hero.totalTeam - hero.directReferrals),
    level3Count: 0,
    level1Income: hero.directReferralIncome,
    level2Income: Math.max(0, hero.totalEarned - hero.directReferralIncome),
    level3Income: 0,
    createdAt: '2026-10-05T10:00:00.000Z',
  };
}
