import { Helmet } from 'react-helmet-async';
import PageMetadata from '@/components/PageMetadata';
import { BUSINESS_ID } from '@/lib/pageSeo';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ContactForm from '@/components/sections/ContactForm';
import FAQSection from '@/components/sections/FAQSection';

const Contact = () => {
  const { language } = useLanguage();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "name": language === 'en' ? "Contact Jimmy Hada Photography" : "Contact Jimmy Hada Photography",
    "description": language === 'en'
      ? "Get in touch to check availability for your wedding or event in Cluj-Napoca."
      : "Contactează-mă pentru a verifica disponibilitatea pentru nunta sau evenimentul tău.",
    "url": "https://jimmyhada.com/contact",
    "mainEntity": { "@id": BUSINESS_ID }
  };

  return (
    <>
      <PageMetadata page="contact" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <Header />
      
      <main className="min-h-screen">
        <ContactForm isFullPage={true} />
        <FAQSection />
      </main>

      <Footer />
    </>
  );
};

export default Contact;
