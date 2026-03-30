/**
 * React Query hooks for the Future Optics Billing Dashboard.
 * 
 * These hooks communicate with the Next.js API proxy routes defined in app/api/,
 * which in turn proxy requests to the external Ekinpay API, or a local MongoDB database.
 *
 * Usage:
 *   const { data, isLoading, error } = useCustomers({ page: 1, limit: 50 });
 *   const mutation = useCreateCustomer();
 *   mutation.mutate(payload);
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
export { QueryClient, QueryClientProvider };

// ─── Generic fetch helper ────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers as Record<string, string>),
    },
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || `Request failed: ${res.status}`);
  }
  return json.data ?? json;
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export function useAnalytics() {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: () =>
      apiFetch<{
        totalCustomers: number;
        activeCustomers: number;
        expiredCustomers: number;
        onlineCustomers: number;
        revenue?: number;
      }>("/api/v1/analytics"),
    staleTime: 60_000, // 1 min
    refetchInterval: 120_000, // auto-refresh every 2 min
  });
}

// ─── Customers ───────────────────────────────────────────────────────────────

export interface Customer {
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

export interface CustomersFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  service?: string;
}

export function useCustomers(filters?: CustomersFilters) {
  const qs = new URLSearchParams();
  if (filters?.page) qs.set("page", String(filters.page));
  if (filters?.limit) qs.set("limit", String(filters.limit));
  if (filters?.search) qs.set("search", filters.search);
  if (filters?.status) qs.set("status", filters.status);
  if (filters?.service) qs.set("service", filters.service);

  return useQuery<Customer[]>({
    queryKey: ["customers", filters],
    queryFn: () => apiFetch(`/api/v1/customers?${qs}`),
    staleTime: 30_000,
  });
}

export function useCustomer(id: string | number) {
  return useQuery<Customer>({
    queryKey: ["customers", id],
    queryFn: () => apiFetch(`/api/v1/customers/${id}`),
    enabled: !!id,
  });
}

export interface CreateCustomerPayload {
  username: string;
  fullName: string;
  phone: string;
  packageId: number;
  service: string;
  password?: string;
  email?: string;
  address?: string;
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation<Customer, Error, CreateCustomerPayload>({
    mutationFn: (payload) =>
      apiFetch("/api/v1/customers", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateCustomer(id: string | number) {
  const queryClient = useQueryClient();
  return useMutation<Customer, Error, Partial<Customer>>({
    mutationFn: (payload) =>
      apiFetch(`/api/v1/customers/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers", id] });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string | number>({
    mutationFn: (id) =>
      apiFetch(`/api/v1/customers/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateCustomerStatus() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, { id: string | number; status: "on" | "off" | "suspended" }>({
    mutationFn: ({ id, status }) =>
      apiFetch(`/api/v1/customers/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["customers", id] });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

// ─── Packages ────────────────────────────────────────────────────────────────

export interface Package {
  id: number;
  name: string;
  type: string;
  price: number;
  rateDown: number;
  rateDownUnit: string;
  rateUp: number;
  rateUpUnit: string;
  validity: number;
  validityUnit: string;
}

export function usePackages() {
  return useQuery<Package[]>({
    queryKey: ["packages"],
    queryFn: () => apiFetch("/api/v1/packages"),
    staleTime: 5 * 60_000, // 5 min — packages rarely change
  });
}

// ─── Sites ──────────────────────────────────────────────────────────────────

export interface Site {
  id: number;
  name: string;
  location?: string;
  status: string;
}

export function useSites() {
  return useQuery<Site[]>({
    queryKey: ["sites"],
    queryFn: () => apiFetch("/api/v1/sites"),
    staleTime: 5 * 60_000,
  });
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export function useLogin() {
  return useMutation<void, Error, { username: string; password: string }>({
    mutationFn: (credentials) =>
      apiFetch("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, void>({
    mutationFn: () => apiFetch("/api/v1/auth/login", { method: "DELETE" }),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export interface CurrentUser {
  id: string;
  username: string;
  fullName?: string;
  role?: string;
  email?: string;
  phone?: string;
}

export function useCurrentUser() {
  return useQuery<CurrentUser>({
    queryKey: ["auth", "me"],
    queryFn: () => apiFetch("/api/v1/auth/me"),
    staleTime: 60_000,
    retry: false,
  });
}

export function useUpdateCurrentUserProfile() {
  const queryClient = useQueryClient();

  return useMutation<CurrentUser, Error, Pick<CurrentUser, "fullName" | "email" | "phone" | "role">>({
    mutationFn: (payload) =>
      apiFetch("/api/v1/auth/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    onSuccess: (user) => {
      queryClient.setQueryData(["auth", "me"], user);
      queryClient.invalidateQueries({ queryKey: ["support"] });
      queryClient.invalidateQueries({ queryKey: ["community"] });
    },
  });
}

// ─── Tickets (MongoDB) ───────────────────────────────────────────────────────

export interface Ticket {
  _id: string;
  id: string;
  subject: string;
  customer: string;
  technician: string;
  dueDate: string;
  status: string;
  createdAt: string;
}

export function useTickets() {
  return useQuery<Ticket[]>({
    queryKey: ["tickets"],
    queryFn: () => apiFetch("/api/v1/tickets"),
    staleTime: 5 * 60_000,
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation<Ticket, Error, any>({
    mutationFn: (payload) =>
      apiFetch("/api/v1/tickets", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

export function useDeleteTicket() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id) =>
      apiFetch(`/api/v1/tickets/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}

// ─── Leads (MongoDB) ─────────────────────────────────────────────────────────

export interface Lead {
  _id: string;
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  status: string;
  createdBy: string;
  createdOn: string;
  createdAt: string;
}

export function useLeads() {
  return useQuery<Lead[]>({
    queryKey: ["leads"],
    queryFn: () => apiFetch("/api/v1/leads"),
    staleTime: 5 * 60_000,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation<Lead, Error, any>({
    mutationFn: (payload) =>
      apiFetch("/api/v1/leads", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id) =>
      apiFetch(`/api/v1/leads/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

// --- Generic dashboard collections -------------------------------------------------

function buildQueryString(params?: Record<string, string | number | boolean | undefined>) {
  const qs = new URLSearchParams();

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      qs.set(key, String(value));
    }
  });

  return qs.toString();
}

export function useDashboardCollection<T>(
  resource: string,
  params?: Record<string, string | number | boolean | undefined>
) {
  const queryString = buildQueryString(params);

  return useQuery<T[]>({
    queryKey: ["dashboard-data", resource, params],
    queryFn: () =>
      apiFetch(`/api/v1/dashboard-data/${resource}${queryString ? `?${queryString}` : ""}`),
    staleTime: 60_000,
  });
}

export function useDashboardItem<T>(resource: string, id?: string | number) {
  return useQuery<T>({
    queryKey: ["dashboard-data", resource, id],
    queryFn: () => apiFetch(`/api/v1/dashboard-data/${resource}/${id}`),
    enabled: !!id,
    staleTime: 60_000,
  });
}

export function useCreateDashboardItem<T, TPayload = Record<string, unknown>>(resource: string) {
  const queryClient = useQueryClient();

  return useMutation<T, Error, TPayload>({
    mutationFn: (payload) =>
      apiFetch(`/api/v1/dashboard-data/${resource}`, {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-data", resource] });
    },
  });
}

export function useUpdateDashboardItem<T, TPayload = Record<string, unknown>>(resource: string) {
  const queryClient = useQueryClient();

  return useMutation<T, Error, { id: string | number; payload: TPayload }>({
    mutationFn: ({ id, payload }) =>
      apiFetch(`/api/v1/dashboard-data/${resource}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-data", resource] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-data", resource, id] });
    },
  });
}

export function useDeleteDashboardItem(resource: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string | number>({
    mutationFn: (id) =>
      apiFetch(`/api/v1/dashboard-data/${resource}/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-data", resource] });
    },
  });
}

export function useTransactions(params?: { customerId?: string | number }) {
  const queryString = buildQueryString(params);

  return useQuery<any[]>({
    queryKey: ["transactions", params],
    queryFn: () =>
      apiFetch(`/api/v1/transactions${queryString ? `?${queryString}` : ""}`),
    staleTime: 60_000,
  });
}
