'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchWebsitePages } from '@/services/pages.service';

export type NavbarPageLink = {
  label: string;
  href: string;
};

function getPageLabel(title: string, slug: string) {
  const normalizedTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '');
  const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9]/g, '');

  if (title.trim() && normalizedTitle !== normalizedSlug) return title.trim();

  return slug
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) =>
      part.toLowerCase() === 'cio'
        ? 'CIO'
        : `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`,
    )
    .join(' ');
}

function toPageLinks(
  pages: Awaited<ReturnType<typeof fetchWebsitePages>>,
  slugPrefix: string,
  routePrefix: string,
  slugPattern?: RegExp,
): NavbarPageLink[] {
  return pages
    .filter((page) => {
      const slug = page.slug.toLowerCase();
      return slug.startsWith(slugPrefix) && (!slugPattern || slugPattern.test(slug));
    })
    .sort((first, second) => {
      const firstYear = Number(first.slug.match(/\d{4}$/)?.[0] ?? 0);
      const secondYear = Number(second.slug.match(/\d{4}$/)?.[0] ?? 0);
      return secondYear - firstYear || first.slug.localeCompare(second.slug);
    })
    .map((page) => ({
      label: getPageLabel(page.title, page.slug),
      href: `${routePrefix}/${encodeURIComponent(page.slug)}`,
    }));
}

export function useNavbarPageLinks(enabled: boolean) {
  const [speakerPages, setSpeakerPages] = useState<NavbarPageLink[]>([]);
  const [winnerPages, setWinnerPages] = useState<NavbarPageLink[]>([]);
  const [partnerPages, setPartnerPages] = useState<NavbarPageLink[]>([]);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(false);
  const isRequestInFlight = useRef(false);

  const loadPages = useCallback(async () => {
    if (isRequestInFlight.current) return;
    isRequestInFlight.current = true;

    try {
      const pages = await fetchWebsitePages();
      if (!isMounted.current) return;

      setSpeakerPages(toPageLinks(pages, 'speaker', '/speakers'));
      setWinnerPages(toPageLinks(pages, 'winner', '/winners'));
      setPartnerPages(toPageLinks(pages, 'partner', '/partners', /^partners?-\d{4}$/));
      setError(null);
    } catch (loadError: unknown) {
      if (isMounted.current) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load navigation pages. Please try again.',
        );
      }
    } finally {
      isRequestInFlight.current = false;
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    void loadPages();

    return () => {
      isMounted.current = false;
    };
  }, [loadPages]);

  useEffect(() => {
    if (!enabled) return;

    void loadPages();
    const intervalId = window.setInterval(() => {
      void loadPages();
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, [enabled, loadPages]);

  return { speakerPages, winnerPages, partnerPages, error };
}
