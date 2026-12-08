'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  fetchWebsiteEvents,
  getWebsiteEventImage,
  getWebsiteEventSlug,
  isMeaCioPowerlistEvent,
  WebsiteEvent,
} from '@/services/events.service';

type EventModeFilter = 'All' | 'Online' | 'Offline';

const EMPTY_EVENT_STATES: Record<EventModeFilter, { src: string; alt: string }> = {
  All: { src: '/assets/events/noevents.webp', alt: 'No events available' },
  Online: { src: '/assets/events/Online-Events.png', alt: 'No online events available' },
  Offline: { src: '/assets/events/Offline-Events.png', alt: 'No offline events available' },
};

function getEventValue(event: WebsiteEvent, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = event[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number') return String(value);
    if (typeof value === 'object' && value !== null) {
      const record = value as Record<string, unknown>;
      const nestedValue = record.name ?? record.city ?? record.title ?? record.label;
      if (typeof nestedValue === 'string' && nestedValue.trim()) return nestedValue.trim();
    }
  }

  return undefined;
}

function getEventMode(event: WebsiteEvent): Exclude<EventModeFilter, 'All'> | undefined {
  const isOnline = event.isOnline ?? event.online;
  if (typeof isOnline === 'boolean') return isOnline ? 'Online' : 'Offline';

  const mode = String(
    getEventValue(event, [
      'type',
      'mode',
      'eventMode',
      'format',
      'attendanceMode',
      'deliveryMode',
    ]) ?? '',
  ).toLowerCase();

  if (/\bonline\b|\bvirtual\b|\bwebinar\b/.test(mode)) return 'Online';
  if (/\boffline\b|\bin.?person\b|\bon.?site\b|\bphysical\b/.test(mode)) return 'Offline';

  return undefined;
}

export default function EventsPage() {
  const [events, setEvents] = useState<WebsiteEvent[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modeFilter, setModeFilter] = useState<EventModeFilter>('All');

  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      setIsLoading(true);

      try {
        const data = await fetchWebsiteEvents();
        if (isMounted) {
          setEvents(Array.isArray(data) ? data : []);
        }
      } catch {
        if (isMounted) {
          setLoadError('Unable to load events. Please try again later.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  const visibleEvents = events?.filter((item) => !isMeaCioPowerlistEvent(item)) ?? null;
  const filteredEvents =
    visibleEvents?.filter((event) => {
      if (modeFilter === 'All') return true;
      return getEventMode(event) === modeFilter;
    }) ?? null;
  const emptyEventState = EMPTY_EVENT_STATES[modeFilter];

  return (
    <>
      <section className="events-index-hero" aria-label="Event highlights">
        <Image
          src="/assets/events/Event-banner.webp"
          alt="CORE Event Highlights. Where technology leaders connect and ideas take shape."
          fill
          priority
          sizes="(max-width: 620px) calc(100vw - 20px), (max-width: 1530px) calc(100vw - 30px), 1500px"
          className="events-index-banner-image"
        />
        <nav className="events-index-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="events-index-breadcrumb-home">
            <Image src="/assets/home/home.png" alt="" width={16} height={16} />
            <span>Home</span>
          </Link>
          <span aria-hidden="true">&gt;</span>
          <span className="events-index-breadcrumb-current" aria-current="page">
            Event
          </span>
        </nav>
      </section>

      <section className="events-index-section" aria-label="Browse events">
        <div className="events-index-container">
          {!isLoading && !loadError && visibleEvents && visibleEvents.length > 0 ? (
            <div className="events-index-filters" role="group" aria-label="Filter events by mode">
              {(['All', 'Online', 'Offline'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`events-index-filter ${modeFilter === filter ? 'is-active' : ''}`}
                  aria-pressed={modeFilter === filter}
                  onClick={() => setModeFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
          ) : null}

          {isLoading ? (
            <div className="events-loading" role="status" aria-label="Loading events">
              <span className="events-loading-spinner" aria-hidden="true" />
            </div>
          ) : loadError ? (
            <p className="events-error" role="alert">
              {loadError}
            </p>
          ) : filteredEvents && filteredEvents.length > 0 ? (
            <div className="events-page-grid">
              {filteredEvents.map((item: WebsiteEvent) => {
                const title = String(item.title ?? item.name ?? item.eventName ?? 'Event');
                const slug = getWebsiteEventSlug(item);
                const imageSrc = getWebsiteEventImage(item);

                return (
                  <Link
                    key={item.id || slug}
                    href={`/events/${encodeURIComponent(slug)}`}
                    className="project-event-link"
                    aria-label={`View event details for ${title}`}
                  >
                    <article className="project-card project-event-card">
                      <div className="project-image-wrap project-event-image-wrap">
                        <Image
                          src={imageSrc}
                          alt={title}
                          fill
                          sizes="(max-width: 620px) 100vw, 50vw"
                          className="project-image project-event-image"
                          unoptimized
                        />
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="events-empty">
              <Image
                src={emptyEventState.src}
                alt={emptyEventState.alt}
                width={400}
                height={400}
                className="events-empty-image"
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
