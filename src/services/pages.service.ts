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
  siteId: string;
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

async function getWebsitePageHeaders() {
  const domain = getWebsiteDomain();
  const auth = await ensureWebsiteAuth(domain);

  return {
    ...buildWebsiteAuthHeaders(auth),
    'x-website-domain': domain,
  };
}

export async function fetchWebsitePages() {
  const response = await apiFetch<WebsitePagesResponse>(API_ENDPOINTS.WEBSITE.PAGES.BASE, {
    requireAuth: false,
    method: 'GET',
    headers: await getWebsitePageHeaders(),
  });

  if (!response.success || !Array.isArray(response.data)) {
    throw new Error(response.message || 'Unable to load website pages.');
  }

  return response.data;
}

export async function fetchWebsitePageBySlug(slug: string) {
  return apiFetch<WebsitePageResponse>(API_ENDPOINTS.WEBSITE.PAGES.BY_SLUG(slug), {
    requireAuth: false,
    method: 'GET',
    headers: await getWebsitePageHeaders(),
  });
}
