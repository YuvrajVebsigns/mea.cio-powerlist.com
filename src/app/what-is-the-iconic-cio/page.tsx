import Link from 'next/link';
export default function AboutUsPage() {
  return (
    <section className="social-media-section iconic-cio-section">
      <div className="social-media-container">
        <div className="social-media-row">
          <article className="social-media-content iconic-cio-content">
            <h1 className="iconic-cio-title">
              Celebrating ICT Trailblazers of Middle East &amp; Africa
            </h1>

            <p className="social-media-highlight">
              The rapid advancement of cutting-edge technologies is intensifying competition across
              the ICT landscape, both locally and globally. As markets become more competitive,
              visionary leadership is crucial for growth and sustainability.
            </p>

            <h2>What is CIO Power List MEA?</h2>

            <p>
              CIO Power List MEA, featuring{' '}
              <strong>
                <em>The ICONIC CIO</em>
              </strong>
              , curated by CXO Capital, brings together Middle East &amp; Africa’s top tech leaders.
              This platform sparks dynamic discussions and offers insights into the latest
              technological trends in the ICT industry.
            </p>

            <p>
              The event honours Chief Information Officers (CIOs) driving modernization and digital
              disruption across the region with the CIO Power List MEA recognition. These leaders
              are advancing innovation, setting new industry standards, and seizing emerging
              opportunities to fuel business growth. By showcasing their achievements, we foster a
              culture of excellence within the ICT sector.
            </p>
          </article>
        </div>
        <div className="social-media-back">
          <Link href="/" className="social-media-back-btn">
            ← Back
          </Link>
        </div>
      </div>
    </section>
  );
}
