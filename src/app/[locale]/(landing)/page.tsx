

"use client";

import React from 'react';
import SEO from '@/components/SEO';
import Hero from '@/components/layout/Hero';
import HowWorks from '@/components/layout/HowWorks';
import FakeProfileAnimate from '@/components/layout/FakeProfileAnimate';
import Testimonials from '@/components/layout/Testimonials';
import Pricing from '@/components/layout/Pricing';
import Cta from '@/components/layout/Cta';
import FAQSection from '@/components/layout/FAQSection';

interface LandingPageProps {}

const LandingPage: React.FC<LandingPageProps> = () => {
  const scrollToPricing = () => {
    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <SEO
        title="SexeIntense | Plan cul, relation sérieuse, amitié, escorte"
        description="Annoncez la couleur. Sur SexeIntense, publiez une annonce claire et trouvez des profils authentiques qui partagent la même intention. Fini les non-dits."
      />

      <Hero scrollToPricing={scrollToPricing} />
      <HowWorks />
      <FakeProfileAnimate />
      <Testimonials />
      <Pricing />
      <FAQSection />
      <Cta />
    </>
  );
};

export default LandingPage;