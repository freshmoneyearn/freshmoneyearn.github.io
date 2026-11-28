export type PlanType = '100' | '500' | '1000';
export type PlanStatus = 'pending' | 'active' | 'rejected';
export type UserRole = 'user' | 'admin';
export type AvatarFrameType = 'crown_gold' | 'platinum_diamond' | 'cyber_emerald' | 'silver_classic' | 'none';
export type IncomeModelType = 'direct' | 'level';

export interface Plan {
  id: PlanType;
  price: number;
  name: string;
  badge?: string;
  popular?: boolean;
  description: string;
  ruleText: string;
  directCommission: number; // ₹65 for 100, ₹365 for 500, ₹765 for 1000
  commission: {
    level1: number;
    level2: number;
    level3: number;
  };
  payoutPerPerson: {
    level1: number;
    level2: number;
    level3: number;
  };
  cardType: 'normal' | 'platinum' | 'crown_gold';
  features: string[];
}

export interface CardPrivacySettings {
  isPublic: boolean;
  maskPhone: boolean;
  maskEmail: boolean;
  maskUpi: boolean;
}

export type CardOrientation = 'landscape' | 'portrait';
export type CardFontStyle = 'royal_serif' | 'editorial_serif' | 'modern_display' | 'classic_bold';
export type CardBackgroundTheme =
  | 'auto'
  | 'imperial_gold'
  | 'titanium_platinum'
  | 'sovereign_emerald'
  | 'crimson_velvet'
  | 'midnight_sapphire'
  | 'champagne_pearl';
export type CardAccentTone = 'gold' | 'platinum' | 'emerald' | 'rose_gold';

export interface CardCustomization {
  orientation: CardOrientation;
  themePreset: CardBackgroundTheme;
  nameFont: CardFontStyle;
  accentTone?: CardAccentTone;
  promoHeadline?: string;
  promoMessage?: string;
  showStatsBadge?: boolean;
}

export type ShareLogPlatform =
  | 'WhatsApp'
  | 'Telegram'
  | 'Facebook'
  | 'X (Twitter)'
  | 'SMS'
  | 'Copy Link'
  | 'Copy ID'
  | 'Other App'
  | 'Direct Contact';

export interface ShareLogEntry {
  id: string;
  platform: ShareLogPlatform;
  targetContact?: string;
  templateUsed?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string; // Document ID / auth UID
  userId: string; // Unique FME ID (e.g. FME1001)
  username: string;
  name: string;
  email: string;
  whatsapp: string;
  telegram: string;
  upiId: string;
  upiName: string;
  sponsorId: string;
  sponsorName: string;
  plan: PlanType;
  planStatus: PlanStatus;
  incomeModel?: IncomeModelType; // 'direct' = Direct Referral Plan, 'level' = 3-Level Team Income Plan
  role: UserRole;
  profilePic: string; // Avatar URL or avatar id
  avatarFrame?: AvatarFrameType; // Premium Frame design system
  cardPrivacy?: CardPrivacySettings; // Public/Private & details masking
  cardCustomization?: CardCustomization; // Custom ID card theme, orientation, name font & QR promo copy
  shareLogs?: ShareLogEntry[]; // History of referral link shares across platforms & contacts
  walletBalance: number; // in ₹
  totalEarned: number; // in ₹
  totalWithdrawn: number; // in ₹
  directReferralCount?: number;
  directReferralIncome?: number;
  level1Count: number;
  level2Count: number;
  level3Count: number;
  level1Income: number;
  level2Income: number;
  level3Income: number;
  createdAt: string;
  password?: string; // stored for demo authentication sync
  paymentProof?: string; // Base64 data URL of transaction screenshot
  paymentProofUploadedAt?: string;
  rejectionReason?: string;
  lastPaymentMethod?: 'upi' | 'stripe' | 'qr';
  mustChangePassword?: boolean;
  createdBySponsorId?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type:
    | 'commission_direct'
    | 'commission_l1'
    | 'commission_l2'
    | 'commission_l3'
    | 'activation_fee'
    | 'plan_payment'
    | 'plan_upgrade'
    | 'withdrawal'
    | 'bonus';
  description: string;
  fromUserId?: string;
  fromUserName?: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
}


export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  upiId: string;
  upiName: string;
  status: 'pending' | 'approved' | 'rejected';
  txnRef?: string;
  adminNote?: string;
  createdAt: string;
}

export interface HomeSliderPhoto {
  id: string; // 'slide-1' to 'slide-7'
  index: number; // 1 to 7
  url: string; // Base64 data URL or external URL
  title?: string; // Optional banner title/headline
  linkUrl?: string; // Optional destination link if user clicks photo
  active: boolean; // whether this photo is active in the slider
}

export interface HomePopupSliderConfig {
  enabled: boolean;
  photos: HomeSliderPhoto[];
  autoPlay: boolean;
  intervalSeconds: number; // default 3 or 4
}

export interface SystemSettings {
  adminUpiId: string;
  adminUpiName: string;
  adminWhatsApp: string;
  adminEmail: string;
  notice: string;
  minWithdrawal: number;
  adminSecretPassword: string; // RAINAKSH
  stripeEnabled: boolean;
  allowDirectRegistration: boolean;
  customLogoUrl?: string;
  selectedLogoId?: string;
  homeSliderConfig?: HomePopupSliderConfig;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'broadcast' | 'payout' | 'verification' | 'system';
  targetUserId: string; // 'all' or specific userId (e.g. FME1024)
  readBy?: string[]; // userIds who read it
  createdAt: string;
  actionUrl?: string;
}

export interface FriendRequest {
  id: string;
  fromUserId: string; // userId or doc id (e.g. FME1024)
  fromUserName: string;
  fromUserFmeId: string;
  fromUserProfilePic: string;
  toUserId: string;
  toUserName: string;
  toUserFmeId?: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface Friendship {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: string;
}

export interface SocialComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorFmeId: string;
  authorProfilePic: string;
  content: string;
  createdAt: string;
}

export interface SocialPost {
  id: string;
  authorId: string;
  authorName: string;
  authorFmeId: string;
  authorProfilePic: string;
  authorPlan?: PlanType;
  authorIncomeModel?: IncomeModelType;
  content: string;
  photoUrl?: string;
  videoUrl?: string; // YouTube or direct video
  linkUrl?: string;
  linkTitle?: string;
  linkDesc?: string;
  likes: string[]; // array of userIds
  comments: SocialComment[];
  category?: 'general' | 'payout' | 'announcement' | 'motivation';
  createdAt: string;
  pinned?: boolean;
}

export interface ChatMessage {
  id: string;
  fromUserId: string;
  toUserId: string; // 'admin' or target userId
  senderName: string;
  senderRole: 'user' | 'admin';
  message: string;
  createdAt: string;
  read: boolean;
  attachmentUrl?: string;
  attachmentType?: 'image' | 'video' | 'link' | 'payment_proof';
  attachmentTitle?: string;
  attachmentDesc?: string;
}

export interface InquiryForm {
  name: string;
  phone: string;
  plan: PlanType;
  message: string;
}

export interface LeaderboardMember {
  rank: number;
  userId: string;
  name: string;
  username: string;
  profilePic: string;
  avatarFrame?: AvatarFrameType;
  plan: PlanType;
  directReferrals: number;
  totalTeam: number;
  totalEarned: number;
  directReferralIncome: number;
  badge?: string;
  city?: string;
  isCurrentUser?: boolean;
}

export interface ActivityLogItem {
  id: string;
  stepNumber: number;
  timestamp: string;
  type:
    | 'referral_joined'
    | 'commission_direct'
    | 'commission_l1'
    | 'commission_l2'
    | 'commission_l3'
    | 'activation_fee'
    | 'plan_payment'
    | 'plan_upgrade'
    | 'withdrawal'
    | 'bonus';
  title: string;
  description: string;
  amount?: number;
  badgeText?: string;
  badgeType?: 'success' | 'warning' | 'info' | 'purple' | 'gold';
  level?: 1 | 2 | 3;
  memberUserId?: string;
  memberName?: string;
  memberPlan?: PlanType;
  status: 'completed' | 'pending';
}

