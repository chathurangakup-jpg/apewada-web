export interface DashboardCategory {
  id: string;
  nameEn: string;
  nameSi?: string;
  slug?: string;
  icon?: string;
}

export interface DashboardWorker {
  id: string;
  name?: string;
  avatarPath?: string | null;
  profession?: string;
  category?: string;
  categories?: { nameEn?: string; slug?: string }[];
  averageRating?: string | number;
  rating?: string | number;
  reviewCount?: number;
  district?: string;
  city?: string;
  location?: {
    district?: string;
    city?: string;
  };
}

export interface DashboardJob {
  id: string;
  title?: string;
  name?: string;
  description?: string;
  category?: string | { nameEn?: string };
  categoryNameEn?: string;
  status?: string;
  budget?: number;
  image?: string;
  images?: string[];
  district?: string;
  city?: string;
  location?: {
    district?: string;
    city?: string;
  };
  createdAt?: string;
}

export interface DashboardData {
  categories: DashboardCategory[];
  topRatedWorkers: DashboardWorker[];
  recentJobs: DashboardJob[];
}

export interface ApiCallDetails {
  endpoint: string;
  method: "GET" | "POST";
  status: number | null;
  ok: boolean;
  durationMs: number;
  error?: string;
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");
const API_PROXY_BASE = "/api/backend";

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

async function request<T>(
  endpoint: string,
  method: "GET" | "POST",
  token?: string,
): Promise<{ value: T; details: ApiCallDetails }> {
  const startedAt = performance.now();
  let response: Response | undefined;

  try {
    response = await fetch(`${API_PROXY_BASE}${endpoint}`, {
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const body = (await response.json()) as ApiEnvelope<T>;
    const durationMs = Math.round(performance.now() - startedAt);

    if (!response.ok || body.success === false || body.data === undefined) {
      throw new Error(
        body.message || `Request failed with status ${response.status}`,
      );
    }

    return {
      value: body.data,
      details: {
        endpoint,
        method,
        status: response.status,
        ok: true,
        durationMs,
      },
    };
  } catch (error) {
    const durationMs = Math.round(performance.now() - startedAt);
    const message =
      error instanceof Error ? error.message : "The request failed";

    throw Object.assign(new Error(message), {
      details: {
        endpoint,
        method,
        status: response?.status ?? null,
        ok: false,
        durationMs,
        error: message,
      } satisfies ApiCallDetails,
    });
  }
}

export async function loadDashboardData(): Promise<{
  data: DashboardData;
  calls: ApiCallDetails[];
}> {
  const guestSession = await request<{ token: string }>(
    "/api/auth/guest",
    "POST",
  );
  const dashboard = await request<DashboardData>(
    "/api/user/getData",
    "GET",
    guestSession.value.token,
  );

  return {
    data: dashboard.value,
    calls: [guestSession.details, dashboard.details],
  };
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}
