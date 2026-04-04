import { persistEkinpaySnapshot } from "@/lib/ekinpay-sync";
import type { EkinpayScope } from "@/lib/ekinpay-sync";

type JsonObject = Record<string, unknown>;

export type ApiEnvelope<T> = {
  success: true;
  data: T;
  message?: string;
  meta?: Record<string, unknown>;
};

export type TransactionsView = "daily" | "period";

export type CustomerActionPayload = {
  action: string;
  [key: string]: unknown;
};

export type TransactionRecord = {
  id?: string;
  _id?: string;
  customer?: string;
  customerName?: string;
  account?: string;
  packageName?: string;
  packageTitle?: string;
  phone?: string;
  msisdn?: string;
  trx?: string;
  code?: string;
  transactionId?: string;
  paybill?: string;
  till?: string;
  name?: string;
  amount?: number;
  amountPaid?: number;
  status?: string;
  date?: string;
  createdAt?: string;
  [key: string]: unknown;
};

export type AdminSettingsPayload = {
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
  [key: string]: unknown;
};

type RequestOptions<T> = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: HeadersInit;
  tenantId?: string | number;
  resource: string;
  normalize?: (data: unknown) => T;
};

const EKINPAY_API_URL = (process.env.EKINPAY_API_URL || "").replace(/\/+$/, "");

function getBearerToken(scope: EkinpayScope) {
  const token =
    scope === "company"
      ? process.env.EKINPAY_COMPANY_BEARER_TOKEN
      : process.env.EKINPAY_SUPERADMIN_BEARER_TOKEN;

  if (!token) {
    throw new Error(`Missing Ekinpay bearer token for ${scope} scope`);
  }

  return token;
}

function buildAuthHeaders(scope: EkinpayScope) {
  const token = getBearerToken(scope);

  return {
    Authorization: `Bearer ${token}`,
    "x-api-key": token,
    "x-tenant-api-key": token,
    "x-ekinpay-api-key": token,
  };
}

function buildUrl(path: string, query?: RequestOptions<unknown>["query"]) {
  if (!EKINPAY_API_URL) {
    throw new Error("Missing EKINPAY_API_URL environment variable");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${EKINPAY_API_URL}${normalizedPath}`);

  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url;
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function pickFirst<T = unknown>(record: JsonObject, keys: string[], fallback?: T) {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== "") {
      return value as T;
    }
  }

  return fallback as T;
}

function normalizeDateValue(value: unknown) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return new Date(value).toISOString();
  }

  return String(value);
}

function normalizeEntity(record: JsonObject) {
  const id = pickFirst(record, ["id", "_id", "uuid", "code", "key", "username"]);

  return {
    ...record,
    ...(id ? { id: String(id) } : {}),
    ...(record._id ? { _id: String(record._id) } : {}),
  };
}

function unwrapEnvelope(payload: unknown) {
  if (!isObject(payload)) {
    return { data: payload, meta: undefined, message: undefined };
  }

  if ("success" in payload || "data" in payload) {
    return {
      data: payload.data,
      meta: isObject(payload.meta) ? payload.meta : undefined,
      message: typeof payload.message === "string" ? payload.message : undefined,
    };
  }

  return {
    data: payload,
    meta: undefined,
    message: undefined,
  };
}

function extractCollection(data: unknown) {
  if (Array.isArray(data)) {
    return { items: data, meta: undefined };
  }

  if (!isObject(data)) {
    return { items: [], meta: undefined };
  }

  const keys = [
    "items",
    "results",
    "rows",
    "records",
    "customers",
    "packages",
    "sites",
    "transactions",
    "companies",
    "plans",
    "roles",
    "staff",
    "referrals",
    "expenses",
    "invoices",
    "clients",
    "coupons",
    "leads",
    "tickets",
    "vouchers",
  ];

  for (const key of keys) {
    if (Array.isArray(data[key])) {
      const meta = Object.fromEntries(
        Object.entries(data).filter(([entryKey]) => entryKey !== key)
      );

      return { items: data[key], meta };
    }
  }

  return { items: [], meta: data };
}

function extractErrorMessage(payload: unknown, status: number) {
  if (isObject(payload)) {
    const details =
      typeof payload.details === "string"
        ? ` (${payload.details})`
        : isObject(payload.details)
          ? ` (${JSON.stringify(payload.details)})`
          : "";
    const message =
      (typeof payload.message === "string" && payload.message) ||
      (typeof payload.error === "string" && payload.error);

    if (message) {
      return `${message}${details}`;
    }

    return `${JSON.stringify(payload)}${details ? ` ${details}` : ""}`;
  }

  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }

  return `Ekinpay request failed with status ${status}`;
}

async function requestEkinpay<T>(
  scope: EkinpayScope,
  path: string,
  { method = "GET", body, headers, query, tenantId, resource, normalize }: RequestOptions<T>
): Promise<ApiEnvelope<T>> {
  const response = await fetch(buildUrl(path, query), {
    method,
    headers: {
      Accept: "application/json",
      ...buildAuthHeaders(scope),
      ...(tenantId ? { "x-tenant-id": String(tenantId), "x-company-id": String(tenantId) } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new Error(extractErrorMessage(payload, response.status));
  }

  if (isObject(payload) && payload.success === false) {
    throw new Error(extractErrorMessage(payload, response.status));
  }

  const envelope = unwrapEnvelope(payload);
  const normalized = normalize ? normalize(envelope.data) : (envelope.data as T);

  await persistEkinpaySnapshot({
    scope,
    resource,
    endpoint: path,
    data: normalized,
    meta: envelope.meta,
    message: envelope.message,
  });

  return {
    success: true,
    data: normalized,
    ...(envelope.message ? { message: envelope.message } : {}),
    ...(envelope.meta ? { meta: envelope.meta } : {}),
  };
}

function normalizeCustomer(record: unknown) {
  const entity = normalizeEntity(isObject(record) ? record : {});

  return {
    ...entity,
    username: String(pickFirst(entity, ["username", "account", "login"], "")),
    fullName: String(
      pickFirst(entity, ["fullName", "full_name", "name", "customerName"], "")
    ),
    phone: String(pickFirst(entity, ["phone", "phoneNumber", "msisdn"], "")),
    email: String(pickFirst(entity, ["email"], "")),
    service: String(pickFirst(entity, ["service", "serviceType", "type"], "PPPOE")),
    status: String(pickFirst(entity, ["status", "state"], "off")).toLowerCase(),
    expiry: normalizeDateValue(
      pickFirst(entity, ["expiry", "expiryDate", "expiresAt", "dueDate"], "")
    ),
    isOnline: Boolean(pickFirst(entity, ["isOnline", "online"], false)),
    createdAt: normalizeDateValue(
      pickFirst(entity, ["createdAt", "created_at", "dateCreated"], "")
    ),
  };
}

function normalizePackage(record: unknown) {
  const entity = normalizeEntity(isObject(record) ? record : {});

  return {
    ...entity,
    name: String(pickFirst(entity, ["name", "title"], "")),
    type: String(pickFirst(entity, ["type", "serviceType", "packageType"], "")),
    price: Number(pickFirst(entity, ["price", "amount", "cost"], 0)),
    rateDown: Number(pickFirst(entity, ["rateDown", "downloadRate"], 0)),
    rateDownUnit: String(pickFirst(entity, ["rateDownUnit", "downloadUnit"], "Mbps")),
    rateUp: Number(pickFirst(entity, ["rateUp", "uploadRate"], 0)),
    rateUpUnit: String(pickFirst(entity, ["rateUpUnit", "uploadUnit"], "Mbps")),
    validity: Number(pickFirst(entity, ["validity", "duration"], 0)),
    validityUnit: String(pickFirst(entity, ["validityUnit", "durationUnit"], "days")),
  };
}

function normalizeSite(record: unknown) {
  const entity = normalizeEntity(isObject(record) ? record : {});

  return {
    ...entity,
    name: String(pickFirst(entity, ["name", "siteName"], "")),
    location: String(pickFirst(entity, ["location", "address"], "")),
    status: String(pickFirst(entity, ["status", "state"], "unknown")),
  };
}

function normalizeTransaction(record: unknown): TransactionRecord {
  const entity = normalizeEntity(isObject(record) ? record : {});

  return {
    ...entity,
    customer: String(pickFirst(entity, ["customer", "account", "username"], "")),
    customerName: String(
      pickFirst(entity, ["customerName", "name", "fullName"], "")
    ),
    account: String(pickFirst(entity, ["account", "username", "customer"], "")),
    packageName: String(
      pickFirst(entity, ["packageName", "packageTitle", "package"], "")
    ),
    packageTitle: String(
      pickFirst(entity, ["packageTitle", "packageName", "package"], "")
    ),
    phone: String(pickFirst(entity, ["phone", "msisdn"], "")),
    msisdn: String(pickFirst(entity, ["msisdn", "phone"], "")),
    trx: String(pickFirst(entity, ["trx", "code", "transactionId", "reference"], "")),
    code: String(pickFirst(entity, ["code", "trx", "transactionId"], "")),
    transactionId: String(
      pickFirst(entity, ["transactionId", "transaction_id", "reference"], "")
    ),
    paybill: String(pickFirst(entity, ["paybill"], "")),
    till: String(pickFirst(entity, ["till"], "")),
    name: String(pickFirst(entity, ["name", "customerName", "fullName"], "")),
    amount: Number(pickFirst(entity, ["amount", "amountPaid", "total"], 0)),
    amountPaid: Number(pickFirst(entity, ["amountPaid", "amount", "total"], 0)),
    status: String(pickFirst(entity, ["status", "state"], "unknown")),
    date: normalizeDateValue(
      pickFirst(entity, ["date", "createdAt", "created_at", "transactionDate"], "")
    ),
    createdAt: normalizeDateValue(
      pickFirst(entity, ["createdAt", "created_at", "date"], "")
    ),
  };
}

function createEmptyAdminSettings(): AdminSettingsPayload {
  return {
    brand: {
      platformName: "",
      shortName: "",
      supportEmail: "",
      supportPortal: "",
      accentHex: "",
      loginHeadline: "",
      legalCompany: "",
      maintenanceMode: false,
      useCompactLogo: false,
    },
    email: {
      senderName: "",
      senderEmail: "",
      replyTo: "",
      smtpHost: "",
      smtpPort: "",
      encryption: "TLS",
      username: "",
      password: "",
      testRecipient: "",
    },
    payment: {
      currency: "KES",
      invoicePrefix: "",
      gracePeriodDays: 0,
      taxRate: 0,
      allowManualCredits: false,
      autoSuspendOverdue: false,
      supportedGateways: {
        mpesa: false,
        stripe: false,
        card: false,
        bankTransfer: false,
      },
    },
    pusher: {
      appId: "",
      key: "",
      cluster: "",
      forceTLS: false,
      enableSupportEvents: false,
      enableCommunityEvents: false,
      enableSystemAlerts: false,
    },
    recaptcha: {
      enabled: false,
      provider: "",
      siteKey: "",
      secretKey: "",
      scoreThreshold: "",
      protectLogin: false,
      protectRegister: false,
      protectForgotPassword: false,
    },
    cookie: {
      enabled: false,
      requireConsent: false,
      analyticsByDefault: false,
      marketingByDefault: false,
      bannerTitle: "",
      bannerCopy: "",
      policyUrl: "",
      privacyUrl: "",
    },
    cache: {
      pageCacheEnabled: false,
      queryCacheWindow: "",
      assetVersion: "",
      lastFlushAt: "",
      lastWarmAt: "",
      namespaces: [],
    },
  };
}

function normalizeAdminSettings(data: unknown): AdminSettingsPayload {
  const empty = createEmptyAdminSettings();

  if (Array.isArray(data)) {
    return data.reduce<AdminSettingsPayload>((accumulator, item) => {
      if (!isObject(item)) {
        return accumulator;
      }

      const category = String(item.category || "");
      const key = String(item.key || "");
      const value = item.value;

      if (category && key && isObject(accumulator[category] as unknown)) {
        (accumulator[category] as JsonObject)[key] = value;
      }

      return accumulator;
    }, empty);
  }

  if (!isObject(data)) {
    return empty;
  }

  return {
    ...empty,
    ...data,
    brand: { ...empty.brand, ...(isObject(data.brand) ? data.brand : {}) },
    email: { ...empty.email, ...(isObject(data.email) ? data.email : {}) },
    payment: {
      ...empty.payment,
      ...(isObject(data.payment) ? data.payment : {}),
      supportedGateways: {
        ...empty.payment.supportedGateways,
        ...(isObject(data.payment) && isObject(data.payment.supportedGateways)
          ? data.payment.supportedGateways
          : {}),
      },
    },
    pusher: { ...empty.pusher, ...(isObject(data.pusher) ? data.pusher : {}) },
    recaptcha: {
      ...empty.recaptcha,
      ...(isObject(data.recaptcha) ? data.recaptcha : {}),
    },
    cookie: { ...empty.cookie, ...(isObject(data.cookie) ? data.cookie : {}) },
    cache: {
      ...empty.cache,
      ...(isObject(data.cache) ? data.cache : {}),
      namespaces:
        isObject(data.cache) && Array.isArray(data.cache.namespaces)
          ? data.cache.namespaces.map((item) => String(item))
          : empty.cache.namespaces,
    },
  };
}

function normalizeCollection<T>(data: unknown, normalizer: (item: unknown) => T) {
  const { items, meta } = extractCollection(data);
  return {
    data: items.map((item) => normalizer(item)),
    meta: isObject(meta) ? meta : undefined,
  };
}

function normalizeGenericRecord(record: unknown) {
  return normalizeEntity(isObject(record) ? record : {});
}

export async function getAnalytics(tenantId?: string | number) {
  return requestEkinpay("company", "/api/v1/analytics", {
    tenantId,
    resource: "analytics",
    normalize: (data) => normalizeEntity(isObject(data) ? data : {}),
  });
}

export async function getCustomers(filters?: Record<string, unknown>, tenantId?: string | number) {
  const result = await requestEkinpay("company", "/api/v1/customers", {
    tenantId,
    resource: "customers",
    query: filters as RequestOptions<unknown>["query"],
    normalize: (data) => normalizeCollection(data, normalizeCustomer),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function getCustomer(id: string | number) {
  return requestEkinpay("company", `/api/v1/customers/${id}`, {
    resource: "customers",
    normalize: normalizeCustomer,
  });
}

export async function createCustomer(payload: Record<string, unknown>) {
  return requestEkinpay("company", "/api/v1/customers", {
    method: "POST",
    body: {
      ...payload,
      full_name: payload.fullName ?? payload.full_name,
      package_id: payload.packageId ?? payload.package_id,
    },
    resource: "customers",
    normalize: normalizeCustomer,
  });
}

export async function updateCustomer(id: string | number, payload: Record<string, unknown>) {
  return requestEkinpay("company", `/api/v1/customers/${id}`, {
    method: "PUT",
    body: payload,
    resource: "customers",
    normalize: normalizeCustomer,
  });
}

export async function deleteCustomer(id: string | number) {
  return requestEkinpay("company", `/api/v1/customers/${id}`, {
    method: "DELETE",
    resource: "customers",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id }),
  });
}

export async function updateCustomerStatus(id: string | number, status: string) {
  return requestEkinpay("company", `/api/v1/customers/${id}/status`, {
    method: "PATCH",
    body: { status },
    resource: "customers",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id, status }),
  });
}

export async function performCustomerAction(
  id: string | number,
  payload: CustomerActionPayload
) {
  return requestEkinpay("company", `/api/v1/customers/${id}/action`, {
    method: "POST",
    body: payload,
    resource: "customer-actions",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id, ...payload }),
  });
}

export async function getPackages(tenantId?: string | number) {
  const result = await requestEkinpay("company", "/api/v1/packages", {
    tenantId,
    resource: "packages",
    normalize: (data) => normalizeCollection(data, normalizePackage),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function getSites(tenantId?: string | number) {
  const result = await requestEkinpay("company", "/api/v1/sites", {
    tenantId,
    resource: "sites",
    normalize: (data) => normalizeCollection(data, normalizeSite),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function getTransactions(view: TransactionsView = "period", tenantId?: string | number) {
  const endpoint =
    view === "daily"
      ? "/api/v1/transactions/daily"
      : "/api/v1/transactions/period";

  const result = await requestEkinpay("company", endpoint, {
    tenantId,
    resource: "transactions",
    normalize: (data) => normalizeCollection(data, normalizeTransaction),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function getAdminSettings() {
  return requestEkinpay("superadmin", "/api/v1/admin/settings", {
    resource: "admin-settings",
    normalize: normalizeAdminSettings,
  });
}

export async function updateAdminSettings(payload: AdminSettingsPayload) {
  return requestEkinpay("superadmin", "/api/v1/admin/settings", {
    method: "PUT",
    body: payload,
    resource: "admin-settings",
    normalize: normalizeAdminSettings,
  });
}

export async function getAdminSettingsCategory(category: string) {
  return requestEkinpay("superadmin", `/api/v1/admin/settings/category/${category}`, {
    resource: "admin-settings",
    normalize: (data) => normalizeAdminSettings({ [category]: data }),
  });
}

export async function getAdminSetting(key: string) {
  return requestEkinpay("superadmin", `/api/v1/admin/settings/${key}`, {
    resource: "admin-settings",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { key }),
  });
}

export async function deleteAdminSetting(key: string) {
  return requestEkinpay("superadmin", `/api/v1/admin/settings/${key}`, {
    method: "DELETE",
    resource: "admin-settings",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { key }),
  });
}

export async function getCompanies(query?: Record<string, unknown>) {
  const result = await requestEkinpay("superadmin", "/api/v1/companies", {
    resource: "companies",
    query: query as RequestOptions<unknown>["query"],
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createCompany(payload: Record<string, unknown>) {
  return requestEkinpay("superadmin", "/api/v1/companies", {
    method: "POST",
    body: payload,
    resource: "companies",
    normalize: normalizeGenericRecord,
  });
}

export async function getCompany(id: string | number) {
  return requestEkinpay("superadmin", `/api/v1/companies/${id}`, {
    resource: "companies",
    normalize: normalizeGenericRecord,
  });
}

export async function updateCompany(id: string | number, payload: Record<string, unknown>) {
  return requestEkinpay("superadmin", `/api/v1/companies/${id}`, {
    method: "PUT",
    body: payload,
    resource: "companies",
    normalize: normalizeGenericRecord,
  });
}

export async function deleteCompany(id: string | number) {
  return requestEkinpay("superadmin", `/api/v1/companies/${id}`, {
    method: "DELETE",
    resource: "companies",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id }),
  });
}

export async function impersonateCompany(id: string | number) {
  return requestEkinpay("superadmin", `/api/v1/companies/${id}/impersonate`, {
    method: "POST",
    resource: "companies",
    normalize: normalizeGenericRecord,
  });
}

export async function updateCompanyPlan(id: string | number, payload: Record<string, unknown>) {
  return requestEkinpay("superadmin", `/api/v1/companies/${id}/plan`, {
    method: "PUT",
    body: payload,
    resource: "companies",
    normalize: normalizeGenericRecord,
  });
}

export async function updateCompanyStatus(
  id: string | number,
  payload: Record<string, unknown>
) {
  return requestEkinpay("superadmin", `/api/v1/companies/${id}/status`, {
    method: "PUT",
    body: payload,
    resource: "companies",
    normalize: normalizeGenericRecord,
  });
}

export async function getPlans() {
  const result = await requestEkinpay("superadmin", "/api/v1/plans", {
    resource: "plans",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createPlan(payload: Record<string, unknown>) {
  return requestEkinpay("superadmin", "/api/v1/plans", {
    method: "POST",
    body: payload,
    resource: "plans",
    normalize: normalizeGenericRecord,
  });
}

export async function updatePlan(id: string | number, payload: Record<string, unknown>) {
  return requestEkinpay("superadmin", `/api/v1/plans/${id}`, {
    method: "PUT",
    body: payload,
    resource: "plans",
    normalize: normalizeGenericRecord,
  });
}

export async function deletePlan(id: string | number) {
  return requestEkinpay("superadmin", `/api/v1/plans/${id}`, {
    method: "DELETE",
    resource: "plans",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id }),
  });
}

export async function getSystemTransactions() {
  const result = await requestEkinpay("superadmin", "/api/v1/system-transactions", {
    resource: "system-transactions",
    normalize: (data) => normalizeCollection(data, normalizeTransaction),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function getRoles(tenantId?: string | number) {
  const result = await requestEkinpay("superadmin", "/api/v1/roles", {
    tenantId,
    resource: "roles",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createRole(payload: Record<string, unknown>, tenantId?: string | number) {
  return requestEkinpay("superadmin", "/api/v1/roles", {
    method: "POST",
    body: payload,
    tenantId,
    resource: "roles",
    normalize: normalizeGenericRecord,
  });
}

export async function getRole(id: string | number) {
  return requestEkinpay("superadmin", `/api/v1/roles/${id}`, {
    resource: "roles",
    normalize: normalizeGenericRecord,
  });
}

export async function updateRole(id: string | number, payload: Record<string, unknown>) {
  return requestEkinpay("superadmin", `/api/v1/roles/${id}`, {
    method: "PUT",
    body: payload,
    resource: "roles",
    normalize: normalizeGenericRecord,
  });
}

export async function deleteRole(id: string | number) {
  return requestEkinpay("superadmin", `/api/v1/roles/${id}`, {
    method: "DELETE",
    resource: "roles",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id }),
  });
}

export async function getStaff() {
  const result = await requestEkinpay("superadmin", "/api/v1/staff", {
    resource: "staff",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function getCompanyStaff(tenantId?: string | number) {
  const result = await requestEkinpay("company", "/api/v1/staff", {
    tenantId,
    resource: "staff",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createCompanyStaff(payload: Record<string, unknown>, tenantId?: string | number) {
  return requestEkinpay("company", "/api/v1/staff", {
    method: "POST",
    body: payload,
    tenantId,
    resource: "staff",
    normalize: normalizeGenericRecord,
  });
}

export async function getReferrals(scope: EkinpayScope = "company", tenantId?: string | number) {
  const result = await requestEkinpay(scope, "/api/v1/referrals", {
    tenantId,
    resource: "referrals",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function getExpenses(tenantId?: string | number) {
  const result = await requestEkinpay("company", "/api/v1/expenses", {
    tenantId,
    resource: "expenses",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createExpense(payload: Record<string, unknown>, tenantId?: string | number) {
  return requestEkinpay("company", "/api/v1/expenses", {
    method: "POST",
    body: payload,
    tenantId,
    resource: "expenses",
    normalize: normalizeGenericRecord,
  });
}

export async function getInvoices(tenantId?: string | number) {
  const result = await requestEkinpay("company", "/api/v1/invoices", {
    tenantId,
    resource: "invoices",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createInvoice(payload: Record<string, unknown>, tenantId?: string | number) {
  return requestEkinpay("company", "/api/v1/invoices", {
    method: "POST",
    body: payload,
    tenantId,
    resource: "invoices",
    normalize: normalizeGenericRecord,
  });
}

export async function getAcsClients(tenantId?: string | number) {
  const result = await requestEkinpay("company", "/api/v1/acs-clients", {
    tenantId,
    resource: "acs-clients",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function getCoupons() {
  const result = await requestEkinpay("superadmin", "/api/v1/coupons", {
    resource: "coupons",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createCoupon(payload: Record<string, unknown>) {
  return requestEkinpay("superadmin", "/api/v1/coupons", {
    method: "POST",
    body: payload,
    resource: "coupons",
    normalize: normalizeGenericRecord,
  });
}

export async function getLeads() {
  const result = await requestEkinpay("company", "/api/v1/leads", {
    resource: "leads",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createLead(payload: Record<string, unknown>) {
  return requestEkinpay("company", "/api/v1/leads", {
    method: "POST",
    body: payload,
    resource: "leads",
    normalize: normalizeGenericRecord,
  });
}

export async function getLead(id: string | number) {
  return requestEkinpay("company", `/api/v1/leads/${id}`, {
    resource: "leads",
    normalize: normalizeGenericRecord,
  });
}

export async function deleteLead(id: string | number) {
  return requestEkinpay("company", `/api/v1/leads/${id}`, {
    method: "DELETE",
    resource: "leads",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id }),
  });
}

export async function getTickets() {
  const result = await requestEkinpay("company", "/api/v1/tickets", {
    resource: "tickets",
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createTicket(payload: Record<string, unknown>) {
  return requestEkinpay("company", "/api/v1/tickets", {
    method: "POST",
    body: payload,
    resource: "tickets",
    normalize: normalizeGenericRecord,
  });
}

export async function getTicket(id: string | number) {
  return requestEkinpay("company", `/api/v1/tickets/${id}`, {
    resource: "tickets",
    normalize: normalizeGenericRecord,
  });
}

export async function deleteTicket(id: string | number) {
  return requestEkinpay("company", `/api/v1/tickets/${id}`, {
    method: "DELETE",
    resource: "tickets",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id }),
  });
}

export async function getVouchers(query?: Record<string, unknown>) {
  const result = await requestEkinpay("company", "/api/v1/vouchers/groups", {
    resource: "vouchers",
    query: query as RequestOptions<unknown>["query"],
    normalize: (data) => normalizeCollection(data, normalizeGenericRecord),
  });

  return {
    ...result,
    data: result.data.data,
    ...(result.data.meta ? { meta: result.data.meta } : result.meta ? { meta: result.meta } : {}),
  };
}

export async function createVoucher(payload: Record<string, unknown>) {
  return requestEkinpay("company", "/api/v1/vouchers", {
    method: "POST",
    body: payload,
    resource: "vouchers",
    normalize: normalizeGenericRecord,
  });
}

export async function getVoucher(id: string | number) {
  return requestEkinpay("company", `/api/v1/vouchers/${id}`, {
    resource: "vouchers",
    normalize: normalizeGenericRecord,
  });
}

export async function deleteVoucher(id: string | number) {
  return requestEkinpay("company", `/api/v1/vouchers/${id}`, {
    method: "DELETE",
    resource: "vouchers",
    normalize: (data) => normalizeEntity(isObject(data) ? data : { id }),
  });
}
