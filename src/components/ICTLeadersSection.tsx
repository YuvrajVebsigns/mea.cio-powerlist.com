import ICTLeadersCarousel from '@/components/ICTLeadersCarousel';

export default function ICTLeadersSection() {
  return (
    <section className="ict-leaders-section" aria-labelledby="ict-leaders-heading">
      <div className="ict-leaders-card">
        <h2 className="ict-leaders-heading" id="ict-leaders-heading">
          ICT Leaders
        </h2>
        <p className="ict-leaders-description">
          CIO Power List MEA convenes the <em>crème de la crème</em> of technology leadership,
          visionary pioneers driving digital transformation across the region. These influential
          leaders are redefining enterprise innovation and setting benchmarks that resonate across
          the global technology landscape.
        </p>
        <ICTLeadersCarousel />
      </div>
    </section>
  );
}
