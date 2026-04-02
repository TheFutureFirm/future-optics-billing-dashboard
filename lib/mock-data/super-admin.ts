export type SettingsTabId =
  | "brand"
  | "email"
  | "payment"
  | "pusher"
  | "recaptcha"
  | "cookie"
  | "cache";

export interface SettingsNavItem {
  id: SettingsTabId;
  label: string;
  description: string;
  status: string;
}

export interface SuperAdminSettings {
  brand: {
    platformName: string;
    shortName: string;
    supportEmail: string;
    supportPortal: string;
    accentHex: string;
    loginHeadline: string;
    legalCompany: string;
    maintenanceMode: boolean;
    useCompactLogo: boolean;
  };
  email: {
    senderName: string;
    senderEmail: string;
    replyTo: string;
    smtpHost: string;
    smtpPort: string;
    encryption: string;
    username: string;
    password: string;
    testRecipient: string;
  };
  payment: {
    currency: string;
    invoicePrefix: string;
    gracePeriodDays: number;
    taxRate: number;
    allowManualCredits: boolean;
    autoSuspendOverdue: boolean;
    supportedGateways: {
      mpesa: boolean;
      stripe: boolean;
      card: boolean;
      bankTransfer: boolean;
    };
  };
  pusher: {
    appId: string;
    key: string;
    cluster: string;
    forceTLS: boolean;
    enableSupportEvents: boolean;
    enableCommunityEvents: boolean;
    enableSystemAlerts: boolean;
  };
  recaptcha: {
    enabled: boolean;
    provider: string;
    siteKey: string;
    secretKey: string;
    scoreThreshold: string;
    protectLogin: boolean;
    protectRegister: boolean;
    protectForgotPassword: boolean;
  };
  cookie: {
    enabled: boolean;
    requireConsent: boolean;
    analyticsByDefault: boolean;
    marketingByDefault: boolean;
    bannerTitle: string;
    bannerCopy: string;
    policyUrl: string;
    privacyUrl: string;
  };
  cache: {
    pageCacheEnabled: boolean;
    queryCacheWindow: string;
    assetVersion: string;
    lastFlushAt: string;
    lastWarmAt: string;
    namespaces: string[];
  };
}

export interface PermissionItem {
  id: string;
  label: string;
  domain: string;
  description: string;
}

export interface RoleTemplate {
  id: string;
  name: string;
  description: string;
  accent: "primary" | "emerald" | "amber" | "rose" | "sky";
  scope: "platform" | "company" | "hybrid";
  system: boolean;
  assignments: number;
  permissionIds: string[];
}

export interface RoleAssignment {
  id: string;
  fullName: string;
  email: string;
  roleId: string;
  scopeLabel: string;
  status: "active" | "pending" | "disabled";
  lastActive: string;
}

export interface ReferralProgramState {
  enabled: boolean;
  rewardMode: "percentage" | "fixed";
  rewardValue: number;
  payoutThreshold: number;
  cookieWindowDays: number;
  autoApprovePayouts: boolean;
  requireFirstPaidOrder: boolean;
  publicCode: string;
}

export interface ReferralActivity {
  id: string;
  companyName: string;
  referredBy: string;
  region: string;
  planName: string;
  status: "pending" | "qualified" | "paid";
  createdAt: string;
  firstOrderAt: string;
  totalRevenue: number;
  rewardEarned: number;
}

export interface ReferralPayout {
  id: string;
  partnerName: string;
  amount: number;
  period: string;
  method: string;
  requestedAt: string;
  status: "review" | "approved" | "paid";
}

export interface Coupon {
  id: string;
  code: string;
  name: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  appliesTo: string[];
  status: "active" | "scheduled" | "expired" | "archived";
  redemptions: number;
  maxRedemptions: number;
  startDate: string;
  endDate: string;
  stackable: boolean;
  firstOrderOnly: boolean;
}

export interface CouponRedemption {
  id: string;
  code: string;
  companyName: string;
  orderId: string;
  planName: string;
  discountAmount: number;
  redeemedAt: string;
}

export const superAdminSettingsNav: SettingsNavItem[] = [
  { id: "brand", label: "Brand Settings", description: "Identity, product copy, and support touchpoints.", status: "Live" },
  { id: "email", label: "Email Settings", description: "SMTP, sender rules, and delivery checks.", status: "Connected" },
  { id: "payment", label: "Payment Settings", description: "Billing defaults and allowed gateways.", status: "Stable" },
  { id: "pusher", label: "Pusher Settings", description: "Realtime channels for support and communities.", status: "Active" },
  { id: "recaptcha", label: "ReCaptcha Settings", description: "Bot protection for auth and recovery flows.", status: "Guarded" },
  { id: "cookie", label: "Cookie Settings", description: "Consent defaults and legal banner copy.", status: "Synced" },
  { id: "cache", label: "Cache Settings", description: "Flush, warm, and inspect cached surfaces.", status: "Healthy" },
];

const settingsTemplate: SuperAdminSettings = {
  brand: {
    platformName: "The Future Billing",
    shortName: "THE FUTURE",
    supportEmail: "support@futurebilling.app",
    supportPortal: "https://help.futurebilling.app",
    accentHex: "#8c6cd9",
    loginHeadline: "Billing operations for modern ISP teams",
    legalCompany: "Future Firm Technologies Ltd",
    maintenanceMode: false,
    useCompactLogo: true,
  },
  email: {
    senderName: "Future Billing",
    senderEmail: "hello@futurebilling.app",
    replyTo: "support@futurebilling.app",
    smtpHost: "smtp.resend.dev",
    smtpPort: "587",
    encryption: "TLS",
    username: "resend-user",
    password: "sk_live_future_ops_01",
    testRecipient: "ops@futurebilling.app",
  },
  payment: {
    currency: "KES",
    invoicePrefix: "INV",
    gracePeriodDays: 5,
    taxRate: 16,
    allowManualCredits: true,
    autoSuspendOverdue: true,
    supportedGateways: {
      mpesa: true,
      stripe: true,
      card: true,
      bankTransfer: false,
    },
  },
  pusher: {
    appId: "2011003",
    key: "future-key-platform",
    cluster: "ap2",
    forceTLS: true,
    enableSupportEvents: true,
    enableCommunityEvents: true,
    enableSystemAlerts: true,
  },
  recaptcha: {
    enabled: true,
    provider: "Google ReCaptcha v3",
    siteKey: "6LfPlatformSiteKey",
    secretKey: "6LfPlatformSecretKey",
    scoreThreshold: "0.6",
    protectLogin: true,
    protectRegister: true,
    protectForgotPassword: true,
  },
  cookie: {
    enabled: true,
    requireConsent: true,
    analyticsByDefault: false,
    marketingByDefault: false,
    bannerTitle: "We keep the platform fast and compliant",
    bannerCopy: "Choose how analytics and marketing scripts should behave across public and auth-facing surfaces.",
    policyUrl: "https://futurebilling.app/cookies",
    privacyUrl: "https://futurebilling.app/privacy",
  },
  cache: {
    pageCacheEnabled: true,
    queryCacheWindow: "5 minutes",
    assetVersion: "2026.04.02",
    lastFlushAt: "02 Apr 2026, 11:18",
    lastWarmAt: "02 Apr 2026, 11:21",
    namespaces: ["dashboard", "billing", "auth", "support"],
  },
};

export function createMockSuperAdminSettings() {
  return JSON.parse(JSON.stringify(settingsTemplate)) as SuperAdminSettings;
}

export const permissionCatalog: PermissionItem[] = [
  { id: "platform.analytics.view", label: "View analytics", domain: "platform", description: "See platform-wide health, revenue, and growth summaries." },
  { id: "platform.settings.manage", label: "Manage platform settings", domain: "platform", description: "Update global identity, email, and cache configuration." },
  { id: "companies.view", label: "View companies", domain: "company-management", description: "Access company profiles, health signals, and billing state." },
  { id: "companies.manage", label: "Manage companies", domain: "company-management", description: "Create, edit, suspend, or proxy into company workspaces." },
  { id: "plans.view", label: "View plans", domain: "billing", description: "Inspect pricing tiers, renewal terms, and limits." },
  { id: "plans.manage", label: "Manage plans", domain: "billing", description: "Create and change the pricing catalog." },
  { id: "orders.view", label: "View orders", domain: "billing", description: "Review renewals, transactions, and payment history." },
  { id: "orders.manage", label: "Manage orders", domain: "billing", description: "Approve, retry, or override platform orders." },
  { id: "coupons.manage", label: "Manage coupons", domain: "billing", description: "Create campaigns, usage rules, and redemption limits." },
  { id: "referrals.manage", label: "Manage referrals", domain: "billing", description: "Control referral rules, payouts, and qualifications." },
  { id: "support.queue.view", label: "View support queue", domain: "support", description: "Open the global ticket queue and thread summaries." },
  { id: "support.queue.manage", label: "Manage support queue", domain: "support", description: "Resolve, reopen, and moderate platform-wide tickets." },
  { id: "community.view", label: "View communities", domain: "community", description: "Inspect channels, members, and activity signals." },
  { id: "community.moderate", label: "Moderate communities", domain: "community", description: "Send announcements, remove content, and create rooms." },
  { id: "security.roles.manage", label: "Manage roles", domain: "security", description: "Create and update role templates and assignments." },
  { id: "security.audit.view", label: "View audit history", domain: "security", description: "Inspect sensitive changes and operator actions." },
];

const roleTemplates: RoleTemplate[] = [
  {
    id: "role-super-admin",
    name: "Super Admin",
    description: "Full platform coverage across billing, support, and settings.",
    accent: "primary",
    scope: "platform",
    system: true,
    assignments: 3,
    permissionIds: permissionCatalog.map((item) => item.id),
  },
  {
    id: "role-billing-ops",
    name: "Billing Ops",
    description: "Focused on plans, orders, coupons, and referral payouts.",
    accent: "emerald",
    scope: "platform",
    system: true,
    assignments: 4,
    permissionIds: [
      "plans.view",
      "plans.manage",
      "orders.view",
      "orders.manage",
      "coupons.manage",
      "referrals.manage",
      "platform.analytics.view",
    ],
  },
  {
    id: "role-community-moderator",
    name: "Community Moderator",
    description: "Keeps support and company communities operational and safe.",
    accent: "amber",
    scope: "hybrid",
    system: false,
    assignments: 6,
    permissionIds: [
      "support.queue.view",
      "support.queue.manage",
      "community.view",
      "community.moderate",
      "platform.analytics.view",
    ],
  },
  {
    id: "role-company-success",
    name: "Company Success",
    description: "Manages company setup, proxy support, and escalations.",
    accent: "sky",
    scope: "company",
    system: false,
    assignments: 5,
    permissionIds: [
      "companies.view",
      "companies.manage",
      "orders.view",
      "support.queue.view",
      "community.view",
    ],
  },
];

export function createMockRoleTemplates() {
  return roleTemplates.map((item) => ({ ...item, permissionIds: [...item.permissionIds] }));
}

const roleAssignments: RoleAssignment[] = [
  {
    id: "assign-001",
    fullName: "Dennis Mutua",
    email: "dennis@futurebilling.app",
    roleId: "role-super-admin",
    scopeLabel: "Platform",
    status: "active",
    lastActive: "2 minutes ago",
  },
  {
    id: "assign-002",
    fullName: "Amina Noor",
    email: "amina@futurebilling.app",
    roleId: "role-billing-ops",
    scopeLabel: "Billing team",
    status: "active",
    lastActive: "12 minutes ago",
  },
  {
    id: "assign-003",
    fullName: "Brian Kiptoo",
    email: "brian@futurebilling.app",
    roleId: "role-community-moderator",
    scopeLabel: "Community desk",
    status: "pending",
    lastActive: "Invitation sent",
  },
  {
    id: "assign-004",
    fullName: "Lucy Njeri",
    email: "lucy@futurebilling.app",
    roleId: "role-company-success",
    scopeLabel: "Company onboarding",
    status: "active",
    lastActive: "1 hour ago",
  },
];

export function createMockRoleAssignments() {
  return roleAssignments.map((item) => ({ ...item }));
}

const referralProgramTemplate: ReferralProgramState = {
  enabled: true,
  rewardMode: "percentage",
  rewardValue: 12,
  payoutThreshold: 3500,
  cookieWindowDays: 45,
  autoApprovePayouts: false,
  requireFirstPaidOrder: true,
  publicCode: "PARTNER-NET",
};

export function createMockReferralProgram() {
  return { ...referralProgramTemplate };
}

const referralActivities: ReferralActivity[] = [
  {
    id: "ref-001",
    companyName: "Apex Wave",
    referredBy: "Streamline ISP Ltd",
    region: "Nairobi",
    planName: "Enterprise",
    status: "qualified",
    createdAt: "28 Mar 2026",
    firstOrderAt: "31 Mar 2026",
    totalRevenue: 12000,
    rewardEarned: 1440,
  },
  {
    id: "ref-002",
    companyName: "Metro Link",
    referredBy: "Crystal Clear ISP",
    region: "Eldoret",
    planName: "Starter",
    status: "pending",
    createdAt: "30 Mar 2026",
    firstOrderAt: "--",
    totalRevenue: 0,
    rewardEarned: 0,
  },
  {
    id: "ref-003",
    companyName: "NorthBeam",
    referredBy: "Nexus Networks",
    region: "Mombasa",
    planName: "Pro",
    status: "paid",
    createdAt: "21 Mar 2026",
    firstOrderAt: "23 Mar 2026",
    totalRevenue: 7800,
    rewardEarned: 936,
  },
  {
    id: "ref-004",
    companyName: "Blue Mile",
    referredBy: "Streamline ISP Ltd",
    region: "Nakuru",
    planName: "Gold",
    status: "qualified",
    createdAt: "18 Mar 2026",
    firstOrderAt: "20 Mar 2026",
    totalRevenue: 5500,
    rewardEarned: 660,
  },
];

export function createMockReferralActivities() {
  return referralActivities.map((item) => ({ ...item }));
}

const referralPayouts: ReferralPayout[] = [
  {
    id: "pay-001",
    partnerName: "Streamline ISP Ltd",
    amount: 2100,
    period: "March 2026",
    method: "Bank transfer",
    requestedAt: "01 Apr 2026",
    status: "review",
  },
  {
    id: "pay-002",
    partnerName: "Nexus Networks",
    amount: 936,
    period: "March 2026",
    method: "Wallet credit",
    requestedAt: "29 Mar 2026",
    status: "approved",
  },
  {
    id: "pay-003",
    partnerName: "Crystal Clear ISP",
    amount: 540,
    period: "February 2026",
    method: "Wallet credit",
    requestedAt: "02 Mar 2026",
    status: "paid",
  },
];

export function createMockReferralPayouts() {
  return referralPayouts.map((item) => ({ ...item }));
}

const coupons: Coupon[] = [
  {
    id: "coupon-001",
    code: "LAUNCH15",
    name: "Launch 15",
    description: "Kick-off campaign for new company onboarding.",
    type: "percent",
    value: 15,
    appliesTo: ["Starter", "Pro", "Gold"],
    status: "active",
    redemptions: 18,
    maxRedemptions: 80,
    startDate: "2026-03-01",
    endDate: "2026-05-30",
    stackable: false,
    firstOrderOnly: true,
  },
  {
    id: "coupon-002",
    code: "APRIL500",
    name: "April Flat Credit",
    description: "KES 500 off manual renewals during April.",
    type: "fixed",
    value: 500,
    appliesTo: ["Starter", "200"],
    status: "scheduled",
    redemptions: 0,
    maxRedemptions: 50,
    startDate: "2026-04-05",
    endDate: "2026-04-30",
    stackable: false,
    firstOrderOnly: false,
  },
  {
    id: "coupon-003",
    code: "ANNUAL10",
    name: "Annual Saver",
    description: "Reward annual commitments with a 10 percent discount.",
    type: "percent",
    value: 10,
    appliesTo: ["Annual unlimited"],
    status: "active",
    redemptions: 9,
    maxRedemptions: 20,
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    stackable: false,
    firstOrderOnly: false,
  },
  {
    id: "coupon-004",
    code: "FOUNDERS",
    name: "Founders Circle",
    description: "Legacy partner incentive that is no longer active.",
    type: "fixed",
    value: 1000,
    appliesTo: ["Pro", "Gold"],
    status: "expired",
    redemptions: 12,
    maxRedemptions: 12,
    startDate: "2025-11-01",
    endDate: "2026-02-01",
    stackable: true,
    firstOrderOnly: true,
  },
  {
    id: "coupon-005",
    code: "PRIVATEBETA",
    name: "Private Beta",
    description: "Archived code kept only for audit visibility.",
    type: "percent",
    value: 25,
    appliesTo: ["Starter"],
    status: "archived",
    redemptions: 4,
    maxRedemptions: 10,
    startDate: "2025-09-01",
    endDate: "2025-10-01",
    stackable: false,
    firstOrderOnly: true,
  },
];

export function createMockCoupons() {
  return coupons.map((item) => ({ ...item, appliesTo: [...item.appliesTo] }));
}

const couponRedemptions: CouponRedemption[] = [
  {
    id: "redeem-001",
    code: "LAUNCH15",
    companyName: "Apex Wave",
    orderId: "RN02388122",
    planName: "Pro",
    discountAmount: 585,
    redeemedAt: "01 Apr 2026, 09:42",
  },
  {
    id: "redeem-002",
    code: "ANNUAL10",
    companyName: "FutureNet",
    orderId: "RN01944028",
    planName: "Annual unlimited",
    discountAmount: 10000,
    redeemedAt: "29 Mar 2026, 14:10",
  },
  {
    id: "redeem-003",
    code: "FOUNDERS",
    companyName: "White Spot Connect",
    orderId: "RN01011230",
    planName: "Gold",
    discountAmount: 1000,
    redeemedAt: "28 Jan 2026, 10:08",
  },
];

export function createMockCouponRedemptions() {
  return couponRedemptions.map((item) => ({ ...item }));
}

export const couponPlanOptions = [
  "Starter",
  "Standard",
  "Gold",
  "UNLIMITED",
  "Annual unlimited",
  "150",
  "200",
];
