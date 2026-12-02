'use client';

import Image from 'next/image';
import Link from 'next/link';
// import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FaLinkedinIn } from 'react-icons/fa';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';

export default function FoundersMessage() {
  const sectionRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-up',
    initialTransform: 'translateY(40px)',
  });

  return (
    <section ref={sectionRef} className="founder-message-section">
      <div className="founder-message-container">
        {/* LEFT SIDE IMAGE */}
        <div className="founder-image-wrapper">
          <div className="founder-image-frame">
            <Image
              src="/assets/team/AnoopMathur.png"
              alt="Anoop Mathur - Founder"
              width={500}
              height={500}
              className="founder-image"
              priority
            />
          </div>
        </div>

        {/* RIGHT SIDE CONTENT */}
        <div className="founder-content">
          {/* LABEL */}
          <div className="founder-label">
            <span className="founder-label-icon">♟</span>
            <span className="founder-label-text">Founder’s Message</span>
          </div>

          {/* TITLE */}
          {/* <h2 className="founder-title">
            Building Connections in a<br />
            <span>Digital World.</span>
          </h2> */}

          {/* DESCRIPTION */}
          <p className="founder-description">
            In this dynamic modern economy, CIOs and Digital Business Leaders are the visionaries
            shaping the course of businesses. This narrative underscores the pivotal role of CIOs in
            driving revenue expansion, enhancing customer experiences, and spearheading strategic
            metamorphosis that extends beyond conventional IT functions.{' '}
            <Link href="/foundermessage" className="founder-readmore-btn">
              Read more
            </Link>
          </p>

          {/* QUOTE */}
          {/* <blockquote className="founder-quote">
            <p>
              “We innovate to build relationships that deliver exceptional results, every single
              time.”
            </p>
          </blockquote> */}

          {/* AUTHOR */}
          <div className="founder-author">
            <div>
              <h3>Anoop Mathur</h3>
              <span>Founder, CXO Capital</span>
            </div>
            <a
              href="https://www.linkedin.com/in/mathuranoop/"
              className="founder-linkedin"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Anoop Mathur on LinkedIn"
            >
              <FaLinkedinIn size={18} aria-hidden="true" />
            </a>
          </div>

          {/* BUTTON */}
          <Link href="/#contact-section" className="founder-btn">
            <span>Partner With Us</span>
            <div className="founder-btn-icon">
              <ArrowUpRight size={22} />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
