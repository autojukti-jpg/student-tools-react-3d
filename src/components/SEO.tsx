import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description: string;
  path?: string;
}

export const SEO: React.FC<SEOProps> = ({ title, description, path = '/' }) => {
  const fullTitle = `${title} | Student Tools Global`;
  const url = `https://global.autojukti.com${path}`;

  const schemaData = [
    {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: 'Student Tools Global',
      alternateName: 'Learn Better. Grow Faster.',
      url: 'https://global.autojukti.com',
      description,
      email: 'autojukti@gmail.com',
      parentOrganization: {
        '@type': 'Organization',
        name: 'AutoJukti',
        url: 'https://autojukti.com',
        slogan: 'Smart Automation for Smart Business!',
      },
      sameAs: [
        'https://www.facebook.com/profile.php?id=61598056629935',
        'https://www.youtube.com/@AutoJukti',
        'https://www.linkedin.com/company/autojukti',
        'https://www.instagram.com/autojukti',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Student Tools Global',
      url: 'https://global.autojukti.com',
      inLanguage: 'en',
    },
  ];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
    </Helmet>
  );
};
