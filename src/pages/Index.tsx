import PageMetadata from '@/components/PageMetadata';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/sections/HeroSection';
import PortfolioSection from '@/components/sections/PortfolioSection';
import AboutSection from '@/components/sections/AboutSection';
import ServicesSection from '@/components/sections/ServicesSection';
import TestimonialsSection from '@/components/sections/TestimonialsSection';
import FAQSection from '@/components/sections/FAQSection';
import ContactForm from '@/components/sections/ContactForm';
import LocalTrustSection from '@/components/sections/LocalTrustSection';
import FeaturedStoriesSection from '@/components/sections/FeaturedStoriesSection';
import ExperienceTeaser from '@/components/sections/ExperienceTeaser';

const Index = () => {
  return (
    <>
      <PageMetadata page="home" />

      <Header />
      
      <main>
        <HeroSection />
        
        <PortfolioSection showFilters={false} featured />

        <FeaturedStoriesSection />

        <ExperienceTeaser />

        <AboutSection />
        
        <ServicesSection />
        
        {/* <TestimonialsSection /> */}
        
        <FAQSection />
        
        <ContactForm />
        
        <LocalTrustSection />
      </main>

      <Footer />
    </>
  );
};

export default Index;
