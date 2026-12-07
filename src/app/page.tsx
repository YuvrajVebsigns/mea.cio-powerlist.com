import HeroSection from '@/components/HeroSection';
import FoundersMessage from '@/components/FoundersMessage';
import ExpertiseSection from '@/components/ExpertiseSection';
// import KeyClient from '@/components/KeyClient';
// import FAQSection from '@/components/FAQSection';
import ContactSection from '@/components/ContactSection';
import BlogsSection from '@/components/BlogsSection';
import ICTLeadersSection from '@/components/ICTLeadersSection';
// import DialoguesSection from '@/components/DialoguesSection';
// import CIOPowerListProcess from '@/components/Process';
import ProjectsSection from '@/components/ProjectsSection';

export default function Home() {
  return (
    <main>
      {/* <div className="max-w-[1480px] mx-auto"> */}
      <HeroSection />
      <FoundersMessage />
      <ExpertiseSection />
      {/* <TeamSection /> */}
      {/* <KeyClient /> */}
      {/* <CIOPowerListProcess /> */}
      <ProjectsSection />
      {/* <ResearchSection />
      <Brands /> */}
      {/* <FAQSection /> */}

      <BlogsSection />
      <ICTLeadersSection />

      {/* <DialoguesSection /> */}
      <ContactSection />
      {/* <AssociateBrandsPage /> */}
      {/* </div> */}
    </main>
  );
}
