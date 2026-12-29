import React from 'react';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Metadata from '@theme-original/DocItem/Metadata';

// Docusaurus only emits BreadcrumbList for docs; add Article schema to every
// page. Keep the fields in line with ArticleJsonLd.tsx on the main site.
export default function MetadataWrapper(props) {
  const {metadata} = useDoc();
  const {siteConfig} = useDocusaurusContext();
  const publisher = {'@type': 'Organization', name: 'YAFFA', url: siteConfig.url};
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: metadata.title,
    description: metadata.description,
    // permalink lacks the trailing slash that the canonical URL has
    mainEntityOfPage: `${siteConfig.url}${metadata.permalink.replace(/\/?$/, '/')}`,
    image: siteConfig.themeConfig.image,
    // Set from git history by parseFrontMatter in docusaurus.config.js
    datePublished: metadata.frontMatter.date_published,
    dateModified: metadata.frontMatter.date_modified,
    author: publisher,
    publisher,
  };

  return (
    <>
      <Metadata {...props} />
      <Head>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Head>
    </>
  );
}
