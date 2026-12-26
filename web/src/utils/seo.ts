import { useEffect } from 'react';

const SITE_NAME = 'Xilvora Ink';
const DEMO_ORIGIN = 'https://demo.xilvora.ink';

export interface PageSeoOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article' | 'book' | 'profile';
}

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string,
): void {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageSeo({
  title,
  description,
  canonicalPath = '/',
  ogType = 'website',
}: PageSeoOptions): void {
  const trimmedTitle = title.trim();
  const fullTitle = trimmedTitle.endsWith(SITE_NAME)
    ? trimmedTitle
    : `${trimmedTitle} | ${SITE_NAME}`;
  const normalizedPath = canonicalPath.startsWith('/')
    ? canonicalPath
    : `/${canonicalPath}`;
  const canonicalUrl = `${DEMO_ORIGIN}${normalizedPath}`;

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.title = fullTitle;
    upsertMetaTag('name', 'description', description);
    upsertCanonicalLink(canonicalUrl);
    upsertMetaTag('property', 'og:title', fullTitle);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:type', ogType);
    upsertMetaTag('property', 'og:url', canonicalUrl);
  }, [fullTitle, description, canonicalUrl, ogType]);
}
