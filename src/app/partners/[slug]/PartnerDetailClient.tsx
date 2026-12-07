'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ApiError } from '@/services/apiFetch';
import { fetchWebsitePageBySlug, WebsitePage } from '@/services/pages.service';

type PartnerCardData = {
  image: string;
  name: string;
  author: string | null;
};

type PartnerGroupData = {
  title: string | null;
  partners: PartnerCardData[];
};

type PartnerAuthorGroupData = {
  title: string;
  partners: PartnerCardData[];
};

type UnknownRecord = Record<string, unknown>;

const PARTNER_LIST_KEYS = [
  'partners',
  'logos',
  'items',
  'members',
  'images',
  'testimonials',
  'rows',
  'values',
];
const IMAGE_KEYS = ['logo', 'image', 'src', 'url', 'imageUrl', 'logoUrl', 'avatar', 'thumbnail'];

function asRecord(value: unknown): UnknownRecord | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function getArray(record: UnknownRecord | null, keys: string[]) {
  if (!record) return undefined;
  return keys.map((key) => record[key]).find(Array.isArray) as unknown[] | undefined;
}

function getImageSource(value: unknown): string | null {
  if (typeof value === 'string') return value.trim() || null;

  const record = asRecord(value);
  if (!record) return null;

  for (const key of IMAGE_KEYS) {
    const source = record[key];
    if (typeof source === 'string' && source.trim()) return source.trim();
    if (source && typeof source === 'object') {
      const nestedSource = getImageSource(source);
      if (nestedSource) return nestedSource;
    }
  }

  return null;
}

function getPartnerCard(value: unknown, index: number): PartnerCardData | null {
  const image = getImageSource(value);
  if (!image) return null;

  const record = asRecord(value);
  const name = ['name', 'title', 'label', 'alt', 'author']
    .map((key) => record?.[key])
    .find((item): item is string => typeof item === 'string' && Boolean(item.trim()));
  const author =
    typeof record?.author === 'string' && record.author.trim() ? record.author.trim() : null;

  return { image, name: name ?? `Partner ${index + 1}`, author };
}

function getPartnerGroups(page: WebsitePage): PartnerGroupData[] {
  const sections: unknown[] =
    Array.isArray(page.sections) && page.sections.length > 0
      ? page.sections
      : Array.isArray(page.content?.blocks)
        ? page.content.blocks
        : [];

  return sections.flatMap((section) => {
    const sectionRecord = asRecord(section);
    const data = asRecord(sectionRecord?.data);
    const groupRecords =
      getArray(data, ['partnerGroups', 'groups']) ??
      getArray(sectionRecord, ['partnerGroups', 'groups']);

    if (groupRecords) {
      const groups = groupRecords
        .map((group) => {
          const groupRecord = asRecord(group);
          const partners = getArray(groupRecord, PARTNER_LIST_KEYS) ?? [];
          const cards = partners
            .map((partner, partnerIndex) => getPartnerCard(partner, partnerIndex))
            .filter((partner): partner is PartnerCardData => partner !== null);

          return {
            title: typeof groupRecord?.title === 'string' ? groupRecord.title : null,
            partners: cards,
          };
        })
        .filter((group) => group.partners.length > 0);

      if (groups.length > 0) return groups;
    }

    const partners =
      getArray(data, PARTNER_LIST_KEYS) ?? getArray(sectionRecord, PARTNER_LIST_KEYS) ?? [];
    const cards = partners
      .map((partner, partnerIndex) => getPartnerCard(partner, partnerIndex))
      .filter((partner): partner is PartnerCardData => partner !== null);

    if (cards.length === 0) return [];

    const title = [data?.sectionTitle, data?.title, sectionRecord?.title].find(
      (value): value is string => typeof value === 'string' && Boolean(value.trim()),
    );

    return [
      {
        title: title ?? null,
        partners: cards,
      },
    ];
  });
}

function splitPartnerGroups(groups: PartnerGroupData[]) {
  const authorGroups = new Map<string, PartnerAuthorGroupData>();
  const ungroupedGroups: PartnerGroupData[] = [];

  groups.forEach((group) => {
    const ungroupedPartners: PartnerCardData[] = [];

    group.partners.forEach((partner) => {
      const author = partner.author?.trim();
      if (!author) {
        ungroupedPartners.push(partner);
        return;
      }

      const key = author.toLowerCase();
      const authorGroup = authorGroups.get(key);
      if (authorGroup) {
        authorGroup.partners.push(partner);
      } else {
        authorGroups.set(key, { title: author, partners: [partner] });
      }
    });

    if (ungroupedPartners.length > 0) {
      ungroupedGroups.push({ ...group, partners: ungroupedPartners });
    }
  });

  return { authorGroups: Array.from(authorGroups.values()), ungroupedGroups };
}

type PartnerDetailClientProps = {
  slug: string;
};

export default function PartnerDetailClient({ slug }: PartnerDetailClientProps) {
  const [page, setPage] = useState<WebsitePage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collapsedAuthorGroups, setCollapsedAuthorGroups] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let isMounted = true;

    async function loadPage() {
      setIsLoading(true);
      setError(null);
      setPage(null);

      try {
        const response = await fetchWebsitePageBySlug(slug);
        if (!isMounted) return;

        if (response?.success && response.data) {
          setPage(response.data);
          return;
        }

        setError(response?.message ?? 'Unable to load partner page.');
      } catch (loadError: unknown) {
        if (!isMounted) return;
        if (loadError instanceof ApiError && loadError.statusCode === 404) {
          setError(`No partner page was found for ${slug}.`);
        } else {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load partner page. Please try again.',
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadPage();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <main className="winners-detail-page">
        <section className="winners-detail-card" aria-live="polite">
          <p className="winners-kicker">Loading partners...</p>
        </section>
      </main>
    );
  }

  if (error || !page) {
    return (
      <main className="winners-detail-page">
        <section className="winners-detail-card" role="alert">
          <p className="winners-kicker">Unable to load partners</p>
          <p>{error ?? 'No partner page was returned from the backend.'}</p>
        </section>
      </main>
    );
  }

  const year = slug.match(/\d{4}$/)?.[0];
  const partnerGroups = getPartnerGroups(page);
  const { authorGroups, ungroupedGroups } = splitPartnerGroups(partnerGroups);
  const partnerCount = partnerGroups.reduce((total, group) => total + group.partners.length, 0);

  const renderPartnerGrid = (
    group: PartnerGroupData | PartnerAuthorGroupData,
    groupIndex: number,
  ) => (
    <section key={`${group.title}-${groupIndex}`} className="partner-group">
      {group.title ? <h2 className="partner-group-title">{group.title}</h2> : null}
      <div
        className={`partner-grid-static${
          group.partners.length < 5 ? ' partner-grid-static--centered' : ''
        }`}
      >
        {group.partners.map((partner, partnerIndex) => (
          <div
            key={`${partner.image}-${partnerIndex}`}
            className="partner-card partner-card--contained"
          >
            <Image src={partner.image} alt={partner.name} width={500} height={300} unoptimized />
          </div>
        ))}
      </div>
    </section>
  );

  const renderAuthorGroup = (group: PartnerAuthorGroupData, groupIndex: number) => {
    const groupKey = `${slug}:${group.title.toLowerCase()}`;
    const groupId = `partner-author-group-${groupIndex}`;
    const isCollapsed = collapsedAuthorGroups.has(groupKey);

    return (
      <section key={groupKey} className="partner-group">
        <h2 className="partner-group-title partner-author-group-title">
          <button
            type="button"
            className="partner-author-group-toggle"
            aria-expanded={!isCollapsed}
            aria-controls={groupId}
            onClick={() => {
              setCollapsedAuthorGroups((previous) => {
                const next = new Set(previous);
                if (next.has(groupKey)) {
                  next.delete(groupKey);
                } else {
                  next.add(groupKey);
                }
                return next;
              });
            }}
          >
            <span>{group.title}</span>
          </button>
        </h2>
        <div
          id={groupId}
          className={`partner-author-group-cards partner-grid-static${
            group.partners.length < 5 ? ' partner-grid-static--centered' : ''
          }`}
          hidden={isCollapsed}
        >
          {group.partners.map((partner, partnerIndex) => (
            <div
              key={`${partner.image}-${partnerIndex}`}
              className="partner-card partner-card--contained"
            >
              <Image src={partner.image} alt={partner.name} width={500} height={300} unoptimized />
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <main className="winners-detail-page">
      <section className="winners-detail-card">
        <p className="winners-kicker">{`Partners${year ? ` ${year}` : ''}`}</p>
        <h1>{page.title}</h1>
        {page.shortDescription ? (
          <p className="winners-detail-summary">{page.shortDescription}</p>
        ) : null}
      </section>

      {partnerCount > 0 ? (
        <section className="winner-section-block">
          <div className="winner-section-header winner-section-header--centered">
            {/* <h2 className="partner-main-heading">Our Esteemed Partners</h2> */}
            <span>{partnerCount} Partners</span>
          </div>
        </section>
      ) : null}

      <div className="partner2026-container">
        {partnerGroups.length > 0 ? (
          <>
            {authorGroups.map((group, groupIndex) => renderAuthorGroup(group, groupIndex))}
            {ungroupedGroups.map((group, groupIndex) =>
              renderPartnerGrid(group, authorGroups.length + groupIndex),
            )}
          </>
        ) : (
          <section className="partner-group">
            <p>No partner logos were found for this page.</p>
          </section>
        )}
      </div>
    </main>
  );
}
