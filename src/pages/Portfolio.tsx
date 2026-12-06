import { Helmet } from 'react-helmet-async';
import PageMetadata from '@/components/PageMetadata';
import { BUSINESS_ID } from '@/lib/pageSeo';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import PortfolioSection from '@/components/sections/PortfolioSection';
import BackToTopButton from '@/components/BackToTopButton';

const Portfolio = () => {
  const { language } = useLanguage();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "name": language === 'en' 
      ? "Wedding & Event Photography Portfolio | Jimmy Hada"
      : "Portofoliu Fotografie Nuntă & Evenimente | Jimmy Hada",
    "description": language === 'en'
      ? "Documentary wedding and event photography gallery from Cluj-Napoca. Real emotions, natural moments, honest storytelling."
      : "Galerie fotografie documentară de nuntă și evenimente din Cluj-Napoca. Emoții reale, momente naturale, povești autentice.",
    "url": "https://jimmyhada.com/portfolio",
    "author": { "@id": BUSINESS_ID }
  };

  return (
    <>
      <PageMetadata page="portfolio" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <Header />
      
      <main className="pt-24 min-h-screen">
        <PortfolioSection showFilters={true} headingLevel="h1" />
      </main>

      <BackToTopButton />
      <Footer />
    </>
  );
};

export default Portfolio;
