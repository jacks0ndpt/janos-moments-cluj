import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLanguage } from '@/contexts/LanguageContext';
import { PAGE_SEO, SHARE_IMAGE, pageCanonical, type MainPage } from '@/lib/pageSeo';
import { detachStaticHeadTags } from '@/lib/storySeo';

/** Route tags replace static crawler fallbacks only while this page is mounted. */
export default function PageMetadata({ page, seo, noindex = false }: {
  page: MainPage;
  seo?: { title: string; description: string };
  noindex?: boolean;
}) {
  const { language } = useLanguage();
  useEffect(() => {
    const restore = detachStaticHeadTags();
    const selectors = 'meta[property="og:type"], meta[property="og:locale"], meta[name="twitter:card"], meta[name="twitter:image:alt"]';
    const nodes = [...document.head.querySelectorAll(selectors)].filter(node => !node.hasAttribute('data-rh'));
    nodes.forEach(node => node.remove());
    return () => { restore(); nodes.forEach(node => document.head.appendChild(node)); };
  }, []);
  const meta = seo ?? PAGE_SEO[page][language];
  const url = pageCanonical(page);
  return <Helmet>
    <title>{meta.title}</title>
    <meta name="description" content={meta.description} />
    <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow'} />
    <link rel="canonical" href={url} />
    <meta property="og:type" content="website" />
    <meta property="og:url" content={url} />
    <meta property="og:title" content={meta.title} />
    <meta property="og:description" content={meta.description} />
    <meta property="og:locale" content={language === 'ro' ? 'ro_RO' : 'en_US'} />
    <meta property="og:image" content={SHARE_IMAGE} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Jimmy Hada Photography" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={meta.title} />
    <meta name="twitter:description" content={meta.description} />
    <meta name="twitter:image" content={SHARE_IMAGE} />
  </Helmet>;
}