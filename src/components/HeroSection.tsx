'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { fetchWebsitePageBySlug, type WebsitePage } from '@/services/pages.service';

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function getHeroImage(page: WebsitePage) {
  const sections = [...(page.sections ?? []), ...(page.content?.blocks ?? [])];

  for (const section of sections) {
    const data = asRecord(section.data);
    if (!data) continue;

    for (const key of ['bannerImage', 'image', 'imageUrl', 'avatar']) {
      if (typeof data[key] === 'string' && data[key].trim()) return data[key].trim();
    }

    if (Array.isArray(data.testimonials)) {
      for (const testimonial of data.testimonials) {
        const record = asRecord(testimonial);
        if (typeof record?.avatar === 'string' && record.avatar.trim()) {
          return record.avatar.trim();
        }
      }
    }
  }

  return null;
}

export default function HeroSection() {
  const [banner, setBanner] = useState<{ src: string; alt: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBannerLoaded, setIsBannerLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadHeroBanner() {
      try {
        const response = await fetchWebsitePageBySlug('hero-banner');
        const src = getHeroImage(response.data);

        if (!src) {
          throw new Error('The hero-banner page does not contain an image.');
        }

        if (isMounted) {
          setBanner({ src, alt: response.data.title || 'Hero banner' });
        }
      } catch (loadError) {
        // console.error('Unable to load the homepage hero banner.', loadError);
        if (isMounted) setError('The hero banner is currently unavailable.');
      }
    }

    void loadHeroBanner();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="hero-section" aria-busy={!isBannerLoaded && !error}>
      {!isBannerLoaded && !error ? (
        <div className="home-hero-loading" role="status" aria-label="Loading homepage">
          <span className="home-hero-loading-spinner" aria-hidden="true" />
        </div>
      ) : null}
      {banner ? (
        <div className="hero-image-only animate__animated animate__jackInTheBox">
          <Image
            src={banner.src}
            alt={banner.alt}
            width={1920}
            height={800}
            priority
            className="hero-image"
            unoptimized
            onLoad={() => setIsBannerLoaded(true)}
            onError={() => {
              setBanner(null);
              setError('The hero banner image could not be displayed.');
            }}
          />
        </div>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
    </section>
  );
}
