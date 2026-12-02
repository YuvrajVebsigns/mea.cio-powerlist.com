import type { WebsiteBlogItem } from '@/services/blogs.service';

export const FALLBACK_BLOG_IMAGE = '/assets/blogs/blog-1.png';

const IMAGE_SOURCE_KEYS = [
  'medium',
  'large',
  'original',
  'thumbnail',
  'small',
  'url',
  'src',
  'imageUrl',
  'path',
  'file',
];

function getImageSource(value: unknown): string | null {
  if (typeof value === 'string') return value.trim() || null;
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;

  const record = value as Record<string, unknown>;

  for (const key of IMAGE_SOURCE_KEYS) {
    const source = record[key];
    if (typeof source === 'string' && source.trim()) return source.trim();
    if (source && typeof source === 'object') {
      const nestedSource = getImageSource(source);
      if (nestedSource) return nestedSource;
    }
  }

  return null;
}

export function getWebsiteBlogImage(blog: WebsiteBlogItem) {
  return (
    getImageSource(blog.featureImage) ?? getImageSource(blog.seo?.ogImage) ?? FALLBACK_BLOG_IMAGE
  );
}

export function getWebsiteBlogAuthorName(blog: WebsiteBlogItem) {
  return blog.author?.fullName?.trim() || blog.author?.name?.trim() || null;
}

export function getWebsiteBlogAuthorSlug(authorName: string) {
  return authorName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getWebsiteBlogDescription(blog: WebsiteBlogItem) {
  return blog.excerpt || blog.seo?.metaDescription || '';
}
