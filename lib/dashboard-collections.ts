export type DashboardCollectionConfig = {
  collection: string;
  sort?: Record<string, 1 | -1>;
};

export const DASHBOARD_COLLECTIONS: Record<string, DashboardCollectionConfig> = {
  "acs-devices": { collection: "acsDevices", sort: { createdAt: -1 } },
  "audit-logs": { collection: "auditLogs", sort: { createdAt: -1 } },
  "bulk-sms-campaigns": { collection: "bulkSmsCampaigns", sort: { createdAt: -1 } },
  "community-partners": { collection: "communityPartners", sort: { joinedAt: -1, createdAt: -1 } },
  "community-resources": { collection: "communityResources", sort: { createdAt: -1 } },
  "coupon-campaigns": { collection: "couponCampaigns", sort: { createdAt: -1 } },
  "coupon-redemptions": { collection: "couponRedemptions", sort: { redeemedAt: -1, createdAt: -1 } },
  "expense-items": { collection: "expenseItems", sort: { date: -1, createdAt: -1 } },
  "invoice-items": { collection: "invoiceItems", sort: { issueDate: -1, createdAt: -1 } },
  "license-payments": { collection: "licensePayments", sort: { date: -1, createdAt: -1 } },
  "license-plans": { collection: "licensePlans", sort: { order: 1, createdAt: 1 } },
  notifications: { collection: "notifications", sort: { createdAt: -1 } },
  orders: { collection: "orders", sort: { date: -1, createdAt: -1 } },
  profiles: { collection: "profiles", sort: { updatedAt: -1, createdAt: -1 } },
  "referral-activities": { collection: "referralActivities", sort: { createdAt: -1 } },
  "referral-programs": { collection: "referralPrograms", sort: { updatedAt: -1, createdAt: -1 } },
  "referral-payouts": { collection: "referralPayouts", sort: { requestedAt: -1, createdAt: -1 } },
  referrals: { collection: "referrals", sort: { createdAt: -1 } },
  "release-notes": { collection: "releaseNotes", sort: { releasedAt: -1, createdAt: -1 } },
  "role-assignments": { collection: "roleAssignments", sort: { updatedAt: -1, createdAt: -1 } },
  roles: { collection: "roles", sort: { name: 1 } },
  "site-logs": { collection: "siteLogs", sort: { createdAt: -1 } },
  "super-admin-settings": { collection: "superAdminSettings", sort: { updatedAt: -1, createdAt: -1 } },
  "support-messages": { collection: "supportMessages", sort: { createdAt: 1 } },
  "support-threads": { collection: "supportThreads", sort: { updatedAt: -1, createdAt: -1 } },
  "system-users": { collection: "systemUsers", sort: { createdAt: -1 } },
};

export function getDashboardCollectionConfig(resource: string) {
  return DASHBOARD_COLLECTIONS[resource] ?? null;
}
