'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { resolveEventSponsors } from '@/lib/event-sponsors';
import type { WebsiteEvent } from '@/services/events.service';
import type { WebsiteSponsor } from '@/services/sponsors.service';

function getTierClass(tier?: string) {
  if (!tier) return 'event-sponsor-tier-default';
  return `event-sponsor-tier-${tier.toLowerCase()}`;
}

export default function EventSponsorsSection({ event }: { event: WebsiteEvent }) {
  const [sponsors, setSponsors] = useState<WebsiteSponsor[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setSponsors(null);
    setLoadError(false);

    async function loadSponsors() {
      try {
        const data = await resolveEventSponsors(event);
        if (isMounted) setSponsors(data);
      } catch {
        if (isMounted) setLoadError(true);
      }
    }

    void loadSponsors();

    return () => {
      isMounted = false;
    };
  }, [event]);

  if (loadError) {
    return (
      <p className="events-error" role="alert">
        Unable to load event sponsors.
      </p>
    );
  }

  if (!sponsors?.length) return null;

  return (
    <section className="event-sponsors-section" aria-labelledby="event-sponsors-heading">
      <div className="event-details-sidebar-card event-sponsors-card">
        <h3 id="event-sponsors-heading">Event Sponsors</h3>
        <p>Our partners supporting this event.</p>

        <div className="event-sponsors-grid">
          {sponsors.map((sponsor) => (
            <article key={sponsor.id} className="event-sponsor-card">
              {sponsor.logoUrl ? (
                <div className="event-sponsor-logo-wrap">
                  <Image
                    src={sponsor.logoUrl}
                    alt={sponsor.name}
                    width={160}
                    height={56}
                    className="event-sponsor-logo"
                    unoptimized
                  />
                </div>
              ) : null}

              <div className="event-sponsor-meta">
                <strong className="event-sponsor-name">{sponsor.name}</strong>
                {sponsor.tier ? (
                  <span className={`event-sponsor-tier ${getTierClass(sponsor.tier)}`}>
                    {sponsor.tier}
                  </span>
                ) : null}
                {sponsor.description ? (
                  <p className="event-sponsor-description">{sponsor.description}</p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
