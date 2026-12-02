'use client';

import Image from 'next/image';
import Link from 'next/link';
// import { useRef } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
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
        <div className="founder-image-wrapper founder-image-wrapper--details">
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
          <div className="founder-image-details">
            <div className="founder-image-name-row">
              <h2>Anoop Mathur</h2>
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
            <p>Founder, CXO Capital</p>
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
            metamorphosis that extends beyond conventional IT functions.
          </p>
          <p className="founder-description">
            {' '}
            I am thrilled to unveil the forthcoming 3rd edition of CIO Power List MEA 2026,
            featuring The ICONIC CIO, part of the 12th year of the CIO Power List legacy—a
            prestigious platform dedicated to recognising the most influential CIOs and Digital
            Leaders across the region. Scheduled for 28 October 2026 in Dubai, this milestone
            edition continues a decade-long journey of celebrating technology leadership and impact.
          </p>
          <p className="founder-description">
            CIO Power List MEA 2026 is the ultimate celebration of excellence, innovation, and
            disruption. Get ready to nominate and vote for your peer CIOs and Digital Leaders. Stay
            tuned for all the latest updates on speakers, breakout sessions, and recognitions.
          </p>
          <p className="founder-description">
            Join me in celebrating the trailblazers of the ICT landscape at CIO Power List MEA 2026.
            Your participation is eagerly awaited at this engaging event that promotes community
            spirit and collaboration within the ICT industry. Let’s come together to recognize and
            honor the pioneers shaping the future of technology.
          </p>

          {/* QUOTE */}
          {/* <blockquote className="founder-quote">
            <p>
              “We innovate to build relationships that deliver exceptional results, every single
              time.”
            </p>
          </blockquote> */}

          {/* <div className="founder-readmore-wrap">
            <Link href="/aboutus" className="founder-readmore-btn">
              Read more
            </Link>
          </div> */}

          {/* AUTHOR */}
          {/* <div className="founder-author">
            <h3>Anoop Mathur</h3>
            <span>Founder, CORE MEDIA</span>
          </div> */}

          {/* BUTTON */}
          <div className="founder-cta-row">
            <Link href="/#contact-section" className="founder-btn">
              <span>Partner With Us</span>
              <div className="founder-btn-icon">
                <ArrowUpRight size={22} />
              </div>
            </Link>
            <Link href="/" className="founder-back-btn">
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
