'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

const LEADER_IMAGES = [
  '/assets/ICT/1.webp',
  '/assets/ICT/2.webp',
  '/assets/ICT/3.webp',
  '/assets/ICT/5.webp',
  '/assets/ICT/7.webp',
  '/assets/ICT/8.webp',
  '/assets/ICT/9.webp',
  '/assets/ICT/10.webp',
  '/assets/ICT/11.webp',
  '/assets/ICT/12.webp',
  '/assets/ICT/13.webp',
  '/assets/ICT/14.webp',
  '/assets/ICT/15.webp',
  '/assets/ICT/16.webp',
  '/assets/ICT/17.webp',
  '/assets/ICT/18.webp',
  '/assets/ICT/19.webp',
  '/assets/ICT/20.webp',
  '/assets/ICT/21.webp',
  '/assets/ICT/22.webp',
  '/assets/ICT/23.webp',
  '/assets/ICT/24.webp',
  '/assets/ICT/25.webp',
  '/assets/ICT/26.webp',
  '/assets/ICT/27.webp',
  '/assets/ICT/28.webp',
  '/assets/ICT/29.webp',
  '/assets/ICT/30.webp',
  '/assets/ICT/31.webp',
];
const IMAGES_PER_SLIDE = 3;
const SLIDE_COUNT = Math.ceil(LEADER_IMAGES.length / IMAGES_PER_SLIDE);

export default function ICTLeadersCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveSlide((currentSlide) => (currentSlide >= SLIDE_COUNT - 1 ? 0 : currentSlide + 1));
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, []);

  const firstImageIndex = activeSlide * IMAGES_PER_SLIDE;

  return (
    <div className="ict-leaders-carousel" role="region" aria-label="ICT leaders image carousel">
      <div className="ict-leaders-carousel-slide" data-slide-index={activeSlide} key={activeSlide}>
        {Array.from({ length: IMAGES_PER_SLIDE }, (_, offset) => {
          const imageIndex = (firstImageIndex + offset) % LEADER_IMAGES.length;
          const imageSrc = LEADER_IMAGES[imageIndex];

          if (!imageSrc) {
            return null;
          }

          return (
            <div className="ict-leaders-image-card" key={imageIndex}>
              <Image
                src={imageSrc}
                alt={`ICT Leader ${imageIndex + 1}`}
                fill
                sizes="(max-width: 768px) 33vw, 360px"
                className="ict-leaders-image"
                style={{ objectFit: 'contain' }}
              />
            </div>
          );
        })}
      </div>
      <div className="ict-leaders-carousel-pagination" aria-label="Choose image group">
        {Array.from({ length: SLIDE_COUNT }, (_, slideIndex) => (
          <button
            type="button"
            className={`ict-leaders-carousel-dot${activeSlide === slideIndex ? ' is-active' : ''}`}
            key={slideIndex}
            aria-label={`Show image group ${slideIndex + 1} of ${SLIDE_COUNT}`}
            aria-current={activeSlide === slideIndex ? 'true' : undefined}
            onClick={() => setActiveSlide(slideIndex)}
          />
        ))}
      </div>
    </div>
  );
}
