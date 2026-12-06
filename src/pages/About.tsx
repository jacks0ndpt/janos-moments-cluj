import { Helmet } from 'react-helmet-async';
import PageMetadata from '@/components/PageMetadata';
import { BUSINESS_ID } from '@/lib/pageSeo';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import AboutSection from '@/components/sections/AboutSection';
import PortfolioSection from '@/components/sections/PortfolioSection';

const About = () => {
  const { language } = useLanguage();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Jimmy Hada",
    "worksFor": { "@id": BUSINESS_ID },
    "jobTitle": language === 'en' ? "Wedding Photographer" : "Fotograf de Nuntă",
    "description": language === 'en'
      ? "Documentary wedding photographer based in Cluj-Napoca, specializing in authentic moments and natural light photography."
      : "Fotograf documentar de nuntă din Cluj-Napoca, specializat în momente autentice și fotografie cu lumină naturală.",
    "url": "https://jimmyhada.com/about",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Cluj-Napoca",
      "addressCountry": "RO"
    },
    "areaServed": ["Cluj-Napoca", "Transylvania", "Romania"]
  };

  return (
    <>
      <PageMetadata page="about" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <Header />
      
      <main className="min-h-screen">
        <AboutSection isFullPage={true} />
        <PortfolioSection showFilters={false} limit={3} />
      </main>

      <Footer />
    </>
  );
};

export default About;
