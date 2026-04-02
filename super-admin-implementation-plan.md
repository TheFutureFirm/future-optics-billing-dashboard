# Super Admin Remaining Pages Implementation Plan

## Goal

Ship the remaining super admin pages so they feel native to the current dashboard, use the same interaction language, and are robust enough to manage platform-wide data instead of acting as placeholders.

The target pages are:

- `Permissions`
- `Referral Program`
- `Coupons`
- `Settings`

This plan also includes the platform work needed to make those pages safe and consistent:

- secure admin-only data access
- persistent CRUD instead of local-only state or mock timers
- shared admin UI patterns for loaders, forms, tables, stats, modals, toasts, and empty states
- integration hooks into the existing company and super admin flows

## Codebase Audit Summary

### Already substantial in super admin

- `app/dashboard/admin/page.tsx`
- `app/dashboard/admin/companies/page.tsx`
- `app/dashboard/admin/communities/page.tsx`
- `app/dashboard/admin/plans/page.tsx`
- `app/dashboard/admin/orders/page.tsx`
- `app/dashboard/admin/orders/[id]/page.tsx`
- `app/dashboard/admin/support-tickets/page.tsx`

### Still placeholders

- `app/dashboard/admin/permissions/page.tsx`
- `app/dashboard/admin/referral/page.tsx`
- `app/dashboard/admin/coupons/page.tsx`
- `app/dashboard/admin/settings/page.tsx`

### Shared UI patterns already worth preserving

- `components/layout/DashboardLayout.tsx`
- `components/layout/Sidebar.tsx`
- `components/layout/TopBar.tsx`
- `components/ui/DashboardHeader.tsx`
- `components/ui/SearchFilterBar.tsx`
- `components/ui/Modal.tsx`
- `components/ui/ConfirmationModal.tsx`
- `components/ui/Toaster.tsx`

### Existing data foundation we should extend instead of bypassing

- `lib/hooks/useApi.ts`
- `lib/dashboard-collections.ts`
- `app/api/dashboard-data/[resource]/route.ts`
- `app/api/dashboard-data/[resource]/[id]/route.ts`

### Important gaps found during audit

- Existing super admin pages are visually strong, but several still read from `lib/mock-data/admin-dashboard.ts` instead of persistent collections.
- Several admin pages use simulated loading timers instead of query-driven loading states.
- The generic `dashboard-data` CRUD routes are not currently guarded as super-admin-only, even though admin pages are protected at the route level.
- A `permissions` collection is already seeded in `scripts/seed-admin.ts`, but it is not yet exposed through the generic collection registry.
- Company-side settings, roles, and referral pages already contain reusable behavior we can adapt instead of rebuilding from scratch.

## UX Contract For All Super Admin Pages

Every remaining page should follow the same shell and interaction rules.

### Page shell

- `DashboardHeader` at the top with one clear title and one operational subtitle.
- Optional stat cards directly under the header when the page has meaningful KPIs.
- A visual separator before the management workspace when it improves scanability.
- One primary management surface after that: table, split view, tabbed settings panel, or master-detail layout.

### Loading behavior

- Replace fake timers with real query loading states.
- Use skeleton cards, skeleton rows, or skeleton form blocks that match final layout.
- Disable destructive or submit actions while mutations are pending.

### Action patterns

- Primary actions use solid primary buttons.
- Secondary actions use ghost or subtle bordered treatments.
- Destructive actions always require `ConfirmationModal`.
- Success, warning, and failure feedback go through `sonner` toasts.
- Interactive chips, tabs, rows, and cards keep `cursor-pointer`.

### Visual consistency

- Continue the existing dark glass-card language, rounded corners, soft borders, and thin highlight separators.
- Keep stat cards compact, hover-responsive, and icon-led.
- Use the same uppercase micro-label treatment already present in admin pages.
- Reuse the current primary color and theme tokens from `app/globals.css`.

### States every page must cover

- loading
- empty
- filtered-empty
- success
- inline validation error
- mutation error
- destructive confirmation
- mobile layout

## Platform Work Before Page Builds

### 1. Secure the admin data layer

- Add server-side `requireSuperAdmin` enforcement for super-admin resources.
- Do not rely on `proxy.ts` alone for protection.
- Decide whether to protect the generic `dashboard-data` routes globally or introduce dedicated guarded admin routes for admin-only resources.

Recommended rule:

- keep shared company resources accessible through current patterns
- add guarded admin resources or guarded resource allowlists for super-admin-only collections

### 2. Expand resource registry in `lib/dashboard-collections.ts`

Add resources for the remaining modules:

- `permissions`
- `admin-role-templates`
- `platform-settings`
- `coupons`
- `coupon-redemptions`
- `referral-settings`
- `referral-payouts`
- `company-invitations` if the company page is later made fully persistent

### 3. Add typed hooks in `lib/hooks/useApi.ts`

Create typed wrappers for:

- `usePlatformSettings`
- `useUpdatePlatformSettings`
- `usePermissions`
- `useCreatePermission`
- `useRoles`
- `useCreateRoleTemplate`
- `useCoupons`
- `useCreateCoupon`
- `useUpdateCoupon`
- `useCouponRedemptions`
- `useReferralSettings`
- `useUpdateReferralSettings`
- `useReferralPayouts`
- `useCreateReferralPayout`

### 4. Seed and normalize starter data

Seed enough realistic admin data to make the pages usable immediately:

- default permission catalog
- default super-admin role templates
- one platform settings document
- sample coupons with varying states
- referral payout records

## Shared Component Work

Create a small super-admin UI kit under `components/admin/` so the four pages stay aligned.

Recommended shared pieces:

- `AdminStatsRow`
- `AdminStatCard`
- `AdminTableCard`
- `AdminTableToolbar`
- `AdminSectionCard`
- `AdminFormSection`
- `AdminEmptyState`
- `AdminStatusBadge`
- `AdminSettingsNav`
- `AdminKeyValueList`
- `AdminDangerZone`
- `AdminSkeletonTable`
- `AdminSkeletonForm`

These components should reduce repeated inline class composition and fix current inconsistencies between `companies`, `plans`, and `orders`.

## Page-by-Page Delivery Plan

## 1. Settings

### UX direction

Match the reference image by treating settings as a platform control center, not a generic form dump.

- top summary strip with 3 to 4 stat cards
- settings category list that mirrors sidebar tabs
- active panel on the right with grouped sections
- save bar or sticky footer when there are unsaved changes
- test actions inside relevant sections

### Tabs to support

- `brand`
- `email`
- `payment`
- `pusher`
- `recaptcha`
- `cookie`
- `cache`

### Data to manage

- platform name, product copy, logos, support links, default brand assets
- SMTP sender name, host, port, auth state, test-recipient action
- platform payment defaults, supported gateways, fallback billing rules
- realtime provider keys and app settings
- captcha provider keys and enabled routes
- cookie banner defaults and legal links
- cache clear actions, cache scope, last flush timestamps

### Required behaviors

- query-param tab sync using `?tab=...`
- dirty-state detection
- save, reset, and test actions
- field-level validation
- destructive confirmation for cache-clearing operations
- toast feedback for save/test/flush actions

### Integration points

- brand settings feed auth screens and future marketing-facing touchpoints
- email settings support invitations, password reset, order receipts
- payment settings affect plans, orders, coupons, and company billing
- pusher settings connect to support and community realtime flows
- recaptcha affects auth and public entry flows
- cookie settings connect to legal/compliance UI

## 2. Permissions

### UX direction

This should feel like a true RBAC workspace instead of a blank table.

- stat cards for roles, permissions, assigned admins, custom templates
- split layout or tabbed layout for `Roles`, `Permission Catalog`, and `Assignments`
- matrix-style permission chips grouped by domain
- create, clone, edit, archive, and delete role flows

### Data to manage

- permission catalog
- super admin role templates
- company admin role templates
- assignment metadata
- route and feature scopes

### Recommended scopes

- `platform`
- `company-management`
- `billing`
- `support`
- `community`
- `security`
- `settings`

### Required behaviors

- create role modal
- clone existing role
- toggle permissions by grouped categories
- show who is assigned to a role
- confirmation modal for archive or delete
- prevent deletion of protected system roles

### Integration points

- super admin sidebar access
- company impersonation and proxy flows
- company-side user management pages
- support and community moderation capabilities

## 3. Referral Program

### UX direction

Use an analytics-plus-ledger layout rather than a single static referral table.

- overview stat cards
- program configuration panel
- referral activity table
- payout approval queue
- leaderboard or top referrers panel

### Data to manage

- program enabled state
- reward model
- reward amount or percentage
- qualification rules
- payout threshold
- payout records
- referred company history

### Required behaviors

- enable or pause the program
- update reward logic
- review pending payouts
- approve or mark payouts as paid
- export or filter referral activity
- toast feedback and destructive confirmation where needed

### Integration points

- company signup and onboarding source attribution
- completed orders that trigger commissions
- company billing summaries
- super admin analytics dashboard

## 4. Coupons

### UX direction

This page should be campaign-driven and operational.

- top stat cards for active, scheduled, expired, and redeemed coupons
- searchable table with status tabs
- create and edit modal
- redemption side panel or modal
- validation preview for plan restrictions and date windows

### Data to manage

- code
- discount type
- discount value
- applicable plans
- validity window
- max redemptions
- per-company usage rule
- first-order-only rule
- active or inactive status

### Required behaviors

- create, edit, duplicate, archive, and delete coupon flows
- generate code automatically
- show live usage counts
- disable invalid destructive actions
- confirm archive and delete

### Integration points

- orders
- plans
- company creation or checkout flows
- referral stacking rules if business wants both enabled together

## Cross-Page Integration Pass

After the four pages are built, tighten the whole super-admin experience:

- migrate `companies`, `plans`, and `orders` off mock data where practical
- make order detail show coupon and referral provenance
- let company records surface plan, coupon, and referral metadata
- connect permissions into any admin-only actions shown elsewhere
- standardize stat cards, separators, and toolbar spacing across all admin pages

## Recommended Build Order

### Phase 1: Foundation

- read the relevant Next.js app-router docs before edits
- guard admin data access
- add missing collections and typed hooks
- seed realistic starter data

### Phase 2: Shared UI kit plus Settings

- extract reusable admin primitives
- implement the full settings module first because it has the strongest visual reference and the most shared dependency value

### Phase 3: Coupons and Referral Program

- build coupon management
- connect coupons to orders and plans
- build referral analytics and payout workflows

### Phase 4: Permissions

- implement role templates, permission matrix, and assignments
- connect permissions into broader admin actions

### Phase 5: Harmonization and QA

- unify existing admin screens
- remove leftover mock-only admin flows
- run responsive and interaction regression pass

## Definition Of Done

The super-admin area is done when:

- no remaining sidebar destination is a placeholder
- all four target pages are persistent and mutation-capable
- admin-only data changes are server-guarded
- loaders are query-driven, not fake-delay driven
- destructive actions always confirm
- success and failure feedback always toast
- layouts are responsive on desktop and mobile
- settings tabs stay in sync with URL state
- visual rhythm matches the current dashboard language
- coupons, referrals, permissions, and settings each connect to real downstream admin or company workflows

## Recommended First Execution Slice

If implementation starts immediately, the best first slice is:

- secure admin resource access
- add `platform-settings`, `permissions`, `coupons`, and referral resource configs
- extract shared admin page primitives
- fully build `Settings`

That slice creates the foundation the other three pages can reuse and prevents UI drift early.
