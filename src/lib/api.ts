const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5041";

// Normalize all object keys to first-char-lowercase (mirrors System.Text.Json camelCase policy).
// This makes both typed C# responses and dynamic Dapper ExpandoObject responses consistent.
function normalizeKeys(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(normalizeKeys);
  if (val !== null && typeof val === "object") {
    return Object.fromEntries(
      Object.entries(val as Record<string, unknown>).map(([k, v]) => [
        k.charAt(0).toLowerCase() + k.slice(1),
        normalizeKeys(v),
      ])
    );
  }
  return val;
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`API ${res.status}: ${url}`);
  return normalizeKeys(await res.json()) as T;
}

export interface PagedResult<T> {
  total: number;
  page: number;
  limit: number;
  items: T[];
}

export interface ApiCustomer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  companyName: string | null;
  city: string | null;
  state: string | null;
  segment: string;
  lifetimeValue: number;
  totalOrders: number;
  lastActivityDate: string | null;
  followUpDate: string | null;
  followUpNote: string | null;
  createdAt: string;
}

export interface ApiLeadItem {
  id: string;
  stage: string;
  aIScore: string | null;       // AIScore → aIScore after first-char-lower
  aIScoreReason: string | null;
  estimatedValue: number | null;
  claimedAt: string | null;
  lastActivityDate: string | null;
  createdAt: string;
  phone: string;
  name: string;
  companyName: string | null;
  city: string | null;
  segment: string;
  assignedToName: string | null;
  enquiryCount: number;
}

// Typed CallLog from C# — camelCase from System.Text.Json (first-char-lower).
// AI* fields keep their all-caps prefix lowercased only on first char: aI*, aPIMIS*.
export interface ApiCallItem {
  id: string;
  customerId: string | null;
  phone: string;
  direction: string;
  callStatus: string | null;
  durationSeconds: number;
  handledByName: string | null;
  callRemark: string | null;
  aPIMISSummary: string | null;
  aPIMISTranscription: string | null;
  aIEnquiryType: string | null;
  aIExplicitNeed: string | null;
  aINextAction: string | null;
  aIProductInterest: string | null;
  aISentiment: string | null;
  recordingUrl: string | null;
  calledAt: string;
  customerName?: string | null;
  companyName?: string | null;
}

export interface ApiBusyOrder {
  id: string;
  busyOrderId: string;
  voucherNo: string | null;
  orderDate: string;
  totalAmount: number;
  paidAmount: number | null;
  pendingAmount: number | null;
  status: string | null;
  paymentStatus: string | null;
  items: string | null; // JSON-encoded array of order items
  buyerName: string | null;
}

export interface ApiWhatsAppMsg {
  id: string;
  customerId: string | null;
  phone: string;
  direction: string;
  body: string | null;
  status: string | null;
  sentAt: string;
}

export interface ApiLeadDetail {
  id: string;
  customerId: string | null;
  stage: string;
  aIScore: string | null;
  estimatedValue: number | null;
  assignedToName: string | null;
  lastActivityDate: string | null;
  createdAt: string;
}

export interface ApiEnquiry {
  id: string;
  leadId: string;
  source: string;
  externalId: string | null;
  rawText: string | null;
  productName: string | null;
  buyerCity: string | null;
  enquiryDate: string;
}

export interface ApiLeadNote {
  id: string;
  leadId: string;
  body: string;
  createdByName: string | null;
  createdAt: string;
}

export interface ApiLeadFull {
  lead: {
    id: string;
    customerId: string;
    stage: string;
    aIScore: string | null;
    aIScoreReason: string | null;
    estimatedValue: number | null;
    claimedAt: string | null;
    lastActivityDate: string | null;
    createdAt: string;
    lostAt: string | null;
    phone: string;
    name: string;
    companyName: string | null;
    city: string | null;
    segment: string;
    assignedToName: string | null;
    enquiryCount: number;
  };
  enquiries: ApiEnquiry[];
  notes: ApiLeadNote[];
  calls: ApiCallItem[];
}

export interface CustomerDetail {
  customer: ApiCustomer;
  leads: ApiLeadDetail[];
  calls: ApiCallItem[];
  orders: ApiBusyOrder[];
  messages: ApiWhatsAppMsg[];
}

export function isAnswered(callStatus: string | null): boolean {
  // Real APIMIS values: "Connected" = answered, "MISSED" = not answered
  const s = (callStatus ?? "").toUpperCase();
  if (s === "CONNECTED" || s === "ANSWERED") return true;
  if (s === "MISSED" || s === "REJECTED" || s === "BUSY" || s === "NO ANSWER" || s === "NOT ANSWERED" || s === "") return false;
  return s.includes("ANSWER") && !s.includes("NO ANSWER") && !s.includes("NOT ANSWER");
}

export function getCustomers(params?: {
  search?: string;
  segment?: string;
  dead?: boolean;
  page?: number;
  limit?: number;
}): Promise<PagedResult<ApiCustomer>> {
  const url = new URL(`${API_BASE}/api/customers`);
  if (params?.search) url.searchParams.set("search", params.search);
  if (params?.segment && params.segment !== "All") url.searchParams.set("segment", params.segment);
  if (params?.dead) url.searchParams.set("dead", "true");
  url.searchParams.set("page", String(params?.page ?? 1));
  url.searchParams.set("limit", String(params?.limit ?? 10));
  return apiFetch(url.toString());
}

export function getCustomerById(id: string): Promise<CustomerDetail> {
  return apiFetch(`${API_BASE}/api/customers/${id}`);
}

export function getLeads(params?: {
  score?: string;
  page?: number;
  limit?: number;
}): Promise<PagedResult<ApiLeadItem>> {
  const url = new URL(`${API_BASE}/api/leads`);
  if (params?.score && params.score !== "All") url.searchParams.set("score", params.score);
  url.searchParams.set("page", String(params?.page ?? 1));
  url.searchParams.set("limit", String(params?.limit ?? 300));
  return apiFetch(url.toString());
}

export function updateLeadStage(id: string, stage: string): Promise<{ message: string }> {
  return apiFetch(`${API_BASE}/api/leads/${id}/stage`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Stage: stage }),
  });
}

export function getCalls(params?: {
  customerId?: string;
  phone?: string;
  page?: number;
  limit?: number;
}): Promise<PagedResult<ApiCallItem>> {
  const url = new URL(`${API_BASE}/api/calls`);
  if (params?.customerId) url.searchParams.set("customerId", params.customerId);
  if (params?.phone) url.searchParams.set("phone", params.phone);
  url.searchParams.set("page", String(params?.page ?? 1));
  url.searchParams.set("limit", String(params?.limit ?? 100));
  return apiFetch(url.toString());
}

export function getLeadById(id: string): Promise<ApiLeadFull> {
  return apiFetch(`${API_BASE}/api/leads/${id}`);
}

export function convertLead(id: string, segment?: string): Promise<{ message: string; customerId: string }> {
  return apiFetch(`${API_BASE}/api/leads/${id}/convert`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Segment: segment ?? "Frequent" }),
  });
}

export function setCustomerFollowUp(id: string, followUpDate: string | null, note?: string): Promise<{ message: string }> {
  return apiFetch(`${API_BASE}/api/customers/${id}/followup`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ FollowUpDate: followUpDate, Note: note ?? null }),
  });
}

export interface CallStats {
  totalCalls: number;
  totalClients: number;
  incoming: number;
  outgoing: number;
  connected: number;
  missed: number;
  rejected: number;
  avgDurationSeconds: number;
}

export interface CallAnalytics {
  allTime: CallStats;
  today: CallStats;
  daily: Array<{ date: string; total: number; incoming: number; outgoing: number; connected: number; missed: number }>;
  hourly: Array<{ hour: number; calls: number; connected: number; missed: number; rejected: number; totalDurationSeconds: number }>;
  topAgents: Array<{ name: string; callCount: number }>;
}

export function getCallAnalytics(): Promise<CallAnalytics> {
  return apiFetch(`${API_BASE}/api/calls/analytics`);
}

export interface SyncStatus {
  tradeindia: { lastSyncAt: string | null; enquiryCount: number };
  apimis:     { lastSyncAt: string | null; callCount: number };
  indiamart:  { lastSyncAt: string | null; enquiryCount: number };
  quicksell:  { lastSyncAt: string | null; productCount: number };
  totalLeads: number;
  totalCustomers: number;
}

export function getSyncStatus(): Promise<SyncStatus> {
  return apiFetch(`${API_BASE}/api/sync/status`);
}
