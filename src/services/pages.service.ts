import { API_ENDPOINTS } from '@/constants/api';
import { apiFetch } from '@/services/apiFetch';
import { buildWebsiteAuthHeaders, ensureWebsiteAuth, getWebsiteDomain } from '@/lib/website-auth';

export interface WebsitePageContentBlock {
  id?: string;
  type?: string;
  data?: Record<string, unknown>;
}

export interface WebsitePageContent {
  time?: number;
  blocks?: WebsitePageContentBlock[];
  version?: string;
}

export interface WebsitePageSection {
  type?: string;
  order?: number;
  data?: Record<string, unknown>;
}

export interface WebsitePage {
  siteId?: string;
  title: string;
  slug: string;
  shortDescription?: string;
  content?: WebsitePageContent;
  pageType?: string;
  status?: string;
  sections?: WebsitePageSection[];
  isHomepage?: boolean;
  publishedAt?: string;
  seo?: Record<string, unknown>;
  createdBy?: string;
  updatedBy?: string;
  id?: string;
}

export interface WebsitePageResponse {
  success: boolean;
  message: string;
  data: WebsitePage;
}

export interface WebsitePagesResponse {
  success: boolean;
  message: string;
  data: WebsitePage[];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function normalizeWebsitePage(value: unknown): WebsitePage | null {
  const record = asRecord(value);
  if (!record || typeof record.slug !== 'string' || !record.slug.trim()) return null;

  return {
    ...record,
    title: typeof record.title === 'string' ? record.title : record.slug,
    slug: record.slug,
    siteId: typeof record.siteId === 'string' ? record.siteId : undefined,
  } as WebsitePage;
}

function extractPages(value: unknown): WebsitePage[] | null {
  if (Array.isArray(value)) {
    return value.map(normalizeWebsitePage).filter((page): page is WebsitePage => page !== null);
  }

  const record = asRecord(value);
  if (!record) return null;

  for (const key of ['data', 'pages', 'items', 'results']) {
    const collection = record[key];
    if (Array.isArray(collection)) {
      return collection
        .map(normalizeWebsitePage)
        .filter((page): page is WebsitePage => page !== null);
    }

    const nestedPages = extractPages(collection);
    if (nestedPages) return nestedPages;
  }

  return null;
}

async function getWebsitePageHeaders() {
  const domain = getWebsiteDomain();
  const auth = await ensureWebsiteAuth(domain);

  return {
    ...buildWebsiteAuthHeaders(auth),
    'x-website-domain': domain,
  };
}

export async function fetchWebsitePages() {
  const response = await apiFetch<unknown>(API_ENDPOINTS.WEBSITE.PAGES.BASE, {
    requireAuth: false,
    method: 'GET',
    headers: await getWebsitePageHeaders(),
  });
  const responseRecord = asRecord(response);
  const pages = extractPages(response);

  if (responseRecord?.success === false || !pages) {
    throw new Error(
      (typeof responseRecord?.message === 'string' && responseRecord.message) ||
        'Unable to load website pages.',
    );
  }

  return pages;
}

export async function fetchWebsitePageBySlug(slug: string) {
  const response = await apiFetch<unknown>(API_ENDPOINTS.WEBSITE.PAGES.BY_SLUG(slug), {
    requireAuth: false,
    method: 'GET',
    headers: await getWebsitePageHeaders(),
  });
  const responseRecord = asRecord(response);
  const responseData = asRecord(responseRecord?.data) ?? responseRecord;
  const pageRecord =
    responseData && !('slug' in responseData) && !('title' in responseData)
      ? (asRecord(responseData.data) ?? asRecord(responseData.page) ?? asRecord(responseData.item))
      : responseData;
  const page = normalizeWebsitePage(pageRecord);

  if (responseRecord?.success === false || !page) {
    throw new Error(
      (typeof responseRecord?.message === 'string' && responseRecord.message) ||
        'Unable to load website page.',
    );
  }

  return {
    success: responseRecord?.success !== false,
    message: typeof responseRecord?.message === 'string' ? responseRecord.message : '',
    data: page,
  } satisfies WebsitePageResponse;
}
