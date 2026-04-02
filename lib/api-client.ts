/**
 * Ekinpay API Client
 * 
 * Handles all communication with the external Ekinpay ISP billing API.
 * Bearer JWT is stored server-side (never exposed to the browser).
 *
 * API Base: https://nodeapi.ekinpay.com
 * Auth:     POST /api/v1/auth/login  → returns { token, refreshToken }
 * Envelope: { success: boolean, data: T, message: string }
 */

const API_URL = process.env.EKINPAY_API_URL || "https://nodeapi.ekinpay.com";
const EKINPAY_USERNAME = process.env.EKINPAY_USERNAME || "";
const EKINPAY_PASSWORD = process.env.EKINPAY_PASSWORD || "";
const DEBUG_API = process.env.DEBUG_API === "true";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export type TransactionsView = "daily" | "period";

export type CustomerActionName =
  | "activate"
  | "pause"
  | "refresh"
  | "deposit"
  | "extend"
  | "edit_expiry"
  | "change_plan"
  | "delete";

export interface CustomerActionPayload {
  action: CustomerActionName;
  amount?: number;
  months?: number;
  expiry?: string;
  packageId?: number;
}

export interface TransactionRecord {
  _id?: string;
  id?: string | number;
  customer?: string;
  account?: string;
  packageTitle?: string;
  packageName?: string;
  phone?: string;
  msisdn?: string;
  trx?: string;
  code?: string;
  transactionId?: string;
  amount?: number | string;
  amountPaid?: number | string;
  status?: string;
  date?: string;
  createdAt?: string;
  transactionDate?: string;
  paybill?: string;
  till?: string;
  name?: string;
  customerName?: string;
}

export type AdminSettingsPayload = Record<string, unknown>;

// Token cache (server-side only — this module is only used in route handlers / server actions)
let _cachedToken: string | null = null;
let _tokenExpiry: number = 0;

export async function getToken(): Promise<string | null> {
  return _cachedToken && Date.now() < _tokenExpiry ? _cachedToken : null;
}

export function setToken(token: string, expiresInSeconds = 3600) {
  _cachedToken = token;
  _tokenExpiry = Date.now() + expiresInSeconds * 1000;
}

export function clearToken() {
  _cachedToken = null;
  _tokenExpiry = 0;
}

// Auto-authenticate if credentials are available and token is missing
let _autoAuthAttempted = false;

export async function ensureAuthenticated(): Promise<boolean> {
  const hasToken = await getToken();
  
  if (hasToken) {
    return true;
  }

  if (_autoAuthAttempted) {
    return false; // Don't retry indefinitely
  }

  if (!EKINPAY_USERNAME || !EKINPAY_PASSWORD) {
    console.warn("[ensureAuthenticated] No Ekinpay credentials configured in environment");
    return false;
  }

  _autoAuthAttempted = true;

  try {
    console.log("[ensureAuthenticated] Attempting auto-authentication with Ekinpay...");
    await loginToEkinpay(EKINPAY_USERNAME, EKINPAY_PASSWORD);
    console.log("[ensureAuthenticated] Successfully authenticated");
    return true;
  } catch (error) {
    console.error("[ensureAuthenticated] Auto-authentication failed:", error);
    _autoAuthAttempted = false; // Reset for future attempts
    return false;
  }
}

/**
 * Core fetch wrapper — adds auth header, parses envelope, throws on errors.
 */
export async function apiRequest<T = unknown>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<ApiResponse<T>> {
  // Try to ensure we have authentication before making the request
  await ensureAuthenticated();
  
  const authToken = token ?? (await getToken());

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  } else if (DEBUG_API) {
    console.warn(`[apiRequest] No authentication token available for ${path} - API will likely fail with 401`);
  }

  try {
    const url = `${API_URL}${path}`;
    if (DEBUG_API) {
      console.log(`[apiRequest] ${options.method || "GET"} ${url}`);
    }
    
    const res = await fetch(url, {
      ...options,
      headers,
    });

    let body: ApiResponse<T>;
    try {
      body = await res.json();
    } catch {
      const errorMsg = `API returned non-JSON response: ${res.status}`;
      if (DEBUG_API) console.error(`[apiRequest] ${errorMsg}`);
      throw new Error(errorMsg);
    }

    if (res.status === 401) {
      console.error(`[apiRequest] Authentication failed (401) for ${path}`, body);
      clearToken();
      _autoAuthAttempted = false; // Reset to allow retry
      throw new Error("Authentication failed. Ekinpay credentials may be invalid or expired.");
    }

    if (!res.ok || !body.success) {
      const errorMsg = body.message || `API error ${res.status}`;
      if (DEBUG_API) console.error(`[apiRequest] API error: ${errorMsg}`, body);
      throw new Error(errorMsg);
    }

    if (DEBUG_API) {
      console.log(`[apiRequest] Success: ${path}`, { dataLength: body.data ? Object.keys(body.data).length : 0 });
    }
    return body;
  } catch (error) {
    console.error(`[apiRequest] Request failed for ${path}:`, error);
    throw error;
  }
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export async function loginToEkinpay(username: string, password: string) {
  const res = await apiRequest<{ token: string; refreshToken: string }>(
    "/api/v1/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ username, password }),
    },
  );
  if (res.data?.token) {
    setToken(res.data.token);
  }
  return res.data;
}

// ─── Customers ───────────────────────────────────────────────────────────────

export interface EkinpayCustomer {
  id: number;
  username: string;
  fullName: string;
  phone: string;
  email?: string;
  service: "PPPOE" | "DHCP" | "STATIC" | "HOTSPOT";
  status: "on" | "off" | "suspended";
  expiry: string;
  isOnline: boolean;
  createdAt: string;
}

export async function getCustomers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  service?: string;
  type?: "fixed" | "hotspot";
}) {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.search) qs.set("search", params.search);
  if (params?.status) qs.set("status", params.status);
  if (params?.service) qs.set("service", params.service);
  if (params?.type) qs.set("type", params.type);

  return apiRequest<EkinpayCustomer[]>(`/api/v1/customers?${qs}`);
}

export async function getCustomer(id: string | number) {
  return apiRequest<EkinpayCustomer>(`/api/v1/customers/${id}`);
}

export async function createCustomer(payload: {
  username: string;
  fullName: string;
  phone: string;
  packageId: number;
  service: string;
  password?: string;
  email?: string;
  address?: string;
}) {
  return apiRequest<EkinpayCustomer>("/api/v1/customers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCustomer(id: string | number, payload: Partial<EkinpayCustomer>) {
  return apiRequest<EkinpayCustomer>(`/api/v1/customers/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteCustomer(id: string | number) {
  return apiRequest(`/api/v1/customers/${id}`, { method: "DELETE" });
}

export async function updateCustomerStatus(id: string | number, status: "on" | "off" | "suspended") {
  return apiRequest(`/api/v1/customers/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function performCustomerAction(
  id: string | number,
  payload: CustomerActionPayload,
) {
  return apiRequest(`/api/v1/customers/${id}/action`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ─── Packages ────────────────────────────────────────────────────────────────

export interface EkinpayPackage {
  id: number;
  name: string;
  type: "PPPOE" | "DHCP" | "STATIC" | "HOTSPOT";
  price: number;
  rateDown: number;
  rateDownUnit: string;
  rateUp: number;
  rateUpUnit: string;
  validity: number;
  validityUnit: string;
}

export async function getPackages() {
  return apiRequest<EkinpayPackage[]>("/api/v1/packages");
}

// ─── Sites ──────────────────────────────────────────────────────────────────

export interface EkinpaySite {
  id: number;
  name: string;
  location?: string;
  status: string;
}

export async function getSites() {
  return apiRequest<EkinpaySite[]>("/api/v1/sites");
}

// ─── Analytics ──────────────────────────────────────────────────────────────

export async function getAnalytics() {
  return apiRequest<{
    totalCustomers: number;
    activeCustomers: number;
    expiredCustomers: number;
    onlineCustomers: number;
    revenue?: number;
  }>("/api/v1/analytics");
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export async function getTransactions(view: TransactionsView = "period") {
  const path =
    view === "daily" ? "/api/v1/transactions/daily" : "/api/v1/transactions/period";
  return apiRequest<TransactionRecord[]>(path);
}

export async function getAdminSettings() {
  return apiRequest<AdminSettingsPayload>("/api/v1/admin/settings");
}

export async function updateAdminSettings(payload: AdminSettingsPayload) {
  return apiRequest<AdminSettingsPayload>("/api/v1/admin/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function getAdminSettingsCategory(category: string) {
  return apiRequest<AdminSettingsPayload>(`/api/v1/admin/settings/category/${category}`);
}

export async function getAdminSetting(key: string) {
  return apiRequest<AdminSettingsPayload>(`/api/v1/admin/settings/${key}`);
}

export async function deleteAdminSetting(key: string) {
  return apiRequest(`/api/v1/admin/settings/${key}`, {
    method: "DELETE",
  });
}
