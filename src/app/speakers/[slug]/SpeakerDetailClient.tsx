'use client';

import { useEffect, useState } from 'react';
import { fetchWebsitePageBySlug, WebsitePage } from '@/services/pages.service';
import { ApiError } from '@/services/apiFetch';

type SpeakerDetailClientProps = {
  slug: string;
};

type ProfileSection = {
  title: string;
  speakers: unknown[];
};

function getSectionItems(section: unknown) {
  if (Array.isArray(section)) return section;
  if (typeof section !== 'object' || section === null) return [];

  const sectionRecord = section as Record<string, unknown>;
  const data =
    typeof sectionRecord.data === 'object' && sectionRecord.data !== null
      ? (sectionRecord.data as Record<string, unknown>)
      : undefined;
  const candidates = [
    data?.testimonials,
    data?.items,
    data?.members,
    data?.speakers,
    data?.partnerSpeakers,
    data?.winners,
    data?.rows,
    data?.blocks,
    data?.values,
    sectionRecord.testimonials,
    sectionRecord.items,
    sectionRecord.members,
    sectionRecord.speakers,
    sectionRecord.partnerSpeakers,
    sectionRecord.winners,
    sectionRecord.rows,
    sectionRecord.blocks,
    sectionRecord.values,
  ];

  return candidates.find(Array.isArray) ?? [];
}

function getProfileSections(page: WebsitePage): ProfileSection[] {
  const sections: unknown[] = Array.isArray(page.sections)
    ? page.sections
    : Array.isArray(page.content?.blocks)
      ? page.content.blocks
      : [];

  return sections
    .map((section) => {
      if (typeof section !== 'object' || section === null) {
        return { title: page.title || 'Speakers', speakers: getSectionItems(section) };
      }

      const sectionRecord = section as Record<string, unknown>;
      const data =
        typeof sectionRecord.data === 'object' && sectionRecord.data !== null
          ? (sectionRecord.data as Record<string, unknown>)
          : undefined;

      return {
        title:
          (typeof data?.sectionTitle === 'string' && data.sectionTitle) ||
          (typeof data?.title === 'string' && data.title) ||
          (typeof sectionRecord.title === 'string' && sectionRecord.title) ||
          (typeof sectionRecord.type === 'string' && sectionRecord.type) ||
          page.title ||
          'Speakers',
        speakers: getSectionItems(section),
      };
    })
    .filter((section) => section.speakers.length > 0);
}

function getPartnerSpeakerSlug(slug: string) {
  const year = slug.match(/\d{4}$/)?.[0];
  return year ? `partner-speaker-${year}` : null;
}

function SpeakerProfileCard({ profile }: { profile: unknown }) {
  const entry =
    typeof profile === 'object' && profile !== null && !Array.isArray(profile)
      ? (profile as Record<string, unknown>)
      : {};

  return (
    <article
      className="winner-profile-card winner-profile-card--red speaker-profile-card"
      tabIndex={0}
    >
      <div className="winner-profile-media">
        <img
          src={
            typeof entry.avatar === 'string' && entry.avatar
              ? entry.avatar
              : '/assets/speaker/speaker.webp'
          }
          alt={typeof entry.author === 'string' ? entry.author : 'Speaker'}
          className="winner-profile-image"
        />
      </div>

      <div className="winner-profile-body">
        <h3>{typeof entry.author === 'string' ? entry.author : 'Speaker Name'}</h3>
        <div className="speaker-profile-role">
          <p className="winner-profile-category">
            {typeof entry.role === 'string' && entry.role
              ? ` ${entry.role.trim()}`
              : 'Company info unavailable'}
          </p>
        </div>
        {typeof entry.quote === 'string' && entry.quote ? (
          <p className="winner-profile-company">{entry.quote}</p>
        ) : null}
      </div>
    </article>
  );
}

export default function SpeakerDetailClient({ slug }: SpeakerDetailClientProps) {
  const [page, setPage] = useState<WebsitePage | null>(null);
  const [partnerPage, setPartnerPage] = useState<WebsitePage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [partnerError, setPartnerError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPartnerPage(partnerSlug: string) {
      try {
        const response = await fetchWebsitePageBySlug(partnerSlug);
        if (isMounted && response?.success && response.data) {
          setPartnerPage(response.data);
        }
      } catch (partnerLoadError: unknown) {
        if (!isMounted) return;
        if (partnerLoadError instanceof ApiError && partnerLoadError.statusCode === 404) return;

        setPartnerError(
          partnerLoadError instanceof Error
            ? partnerLoadError.message
            : 'Unable to load partner speakers. Please try again.',
        );
      }
    }

    async function loadPage() {
      setIsLoading(true);
      setError(null);
      setPartnerPage(null);
      setPartnerError(null);

      try {
        const response = await fetchWebsitePageBySlug(slug);
        if (!isMounted) return;

        if (response?.success && response.data) {
          setPage(response.data);
          const partnerSlug = getPartnerSpeakerSlug(slug);
          if (partnerSlug) void loadPartnerPage(partnerSlug);
          return;
        }

        setError(response?.message ?? 'Unable to load speaker page.');
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Unable to load speaker page. Please try again.',
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadPage();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <main className="winners-detail-page">
        <section className="winners-detail-card">
          <p className="winners-kicker">Loading speaker...</p>
          {/* <p>Fetching page data for {slug}.</p> */}
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="winners-detail-page">
        <section className="winners-detail-card">
          <p className="winners-kicker">Unable to load speaker</p>
          <p>{error}</p>
        </section>
      </main>
    );
  }

  if (!page) {
    return (
      <main className="winners-detail-page">
        <section className="winners-detail-card">
          <p className="winners-kicker">Speaker not found</p>
          <p>No speaker page was returned for the slug {slug}.</p>
        </section>
      </main>
    );
  }

  const speakerSections = getProfileSections(page);
  const partnerSpeakerSections = partnerPage ? getProfileSections(partnerPage) : [];

  return (
    <main className="winners-detail-page">
      <section className="winners-detail-card">
        <p className="winners-kicker">Speaker Profile</p>
        <h1>{page.title}</h1>
        {page.shortDescription ? (
          <p className="winners-detail-summary">{page.shortDescription}</p>
        ) : null}
      </section>

      {speakerSections.length > 0 ? (
        speakerSections.map((section, sectionIndex) => (
          <section key={sectionIndex} className="winner-section-block">
            <div className="winner-section-header winner-section-header--centered">
              {/* <p className="winner-section-kicker">{section.title || 'Speaker Profiles'}</p> */}
              {/* <h2>{section.title || 'Speaker Profiles'}</h2> */}
              <span>{section.speakers.length} members</span>
              {/* <h3>Speakers 2025</h3> */}
            </div>

            <div className="winner-section-grid speaker-profile-grid">
              {section.speakers.map((profile, index) => (
                <SpeakerProfileCard key={`${section.title}-${index}`} profile={profile} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <section className="winner-section-block">
          <p>No speaker cards were found for this page.</p>
        </section>
      )}

      {partnerSpeakerSections.map((section, sectionIndex) => (
        <section key={`partner-${sectionIndex}`} className="winner-section-block">
          <div className="winner-section-header winner-section-header--centered">
            <h2>{partnerPage?.title || 'Partner Speakers'}</h2>
            <span>{section.speakers.length} partners</span>
          </div>

          <div className="winner-section-grid speaker-profile-grid">
            {section.speakers.map((profile, index) => (
              <SpeakerProfileCard key={`partner-${section.title}-${index}`} profile={profile} />
            ))}
          </div>
        </section>
      ))}

      {partnerError ? (
        <section className="winner-section-block" role="status">
          <p>Unable to load partner speakers: {partnerError}</p>
        </section>
      ) : null}
    </main>
  );
}
