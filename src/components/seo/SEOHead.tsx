import React, { useEffect } from 'react';
import { getPageSEO, BRAND_NAME } from './seoData';
import { buildStructuredData } from './structuredData';

interface SEOHeadProps {
  currentPath: string;
}

function setMetaTag(name: string, content: string, isProperty: boolean = false) {
  const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  const existing = document.querySelectorAll(selector);
  let el = existing[0] as HTMLMetaElement | undefined;

  // Remove any duplicate tags if present
  for (let i = 1; i < existing.length; i++) {
    existing[i].remove();
  }

  if (!el) {
    el = document.createElement('meta');
    if (isProperty) {
      el.setAttribute('property', name);
    } else {
      el.setAttribute('name', name);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(name: string, isProperty: boolean = false) {
  const selector = isProperty ? `meta[property="${name}"]` : `meta[name="${name}"]`;
  document.querySelectorAll(selector).forEach((el) => el.remove());
}

function setCanonicalTag(url: string) {
  const existing = document.querySelectorAll('link[rel="canonical"]');
  let el = existing[0] as HTMLLinkElement | undefined;

  // Remove any duplicate canonical tags if present
  for (let i = 1; i < existing.length; i++) {
    existing[i].remove();
  }

  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function removeCanonicalTag() {
  document.querySelectorAll('link[rel="canonical"]').forEach((el) => el.remove());
}

export const SEOHead: React.FC<SEOHeadProps> = ({ currentPath }) => {
  useEffect(() => {
    const seo = getPageSEO(currentPath);

    // 1. Title
    document.title = seo.title;

    // 2. Standard Meta Tags (remove obsolete keywords tag if present)
    setMetaTag('description', seo.description);
    removeMetaTag('keywords');
    setMetaTag(
      'robots',
      seo.noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    setMetaTag('author', BRAND_NAME);

    // 3. Canonical URL (omit on noindex / 404 pages so they never point to homepage)
    if (seo.noindex) {
      removeCanonicalTag();
    } else {
      setCanonicalTag(seo.canonical);
    }

    // 4. Open Graph Meta Tags (remove redundant og:image:url alias if present)
    setMetaTag('og:site_name', seo.ogSiteName, true);
    setMetaTag('og:locale', 'en_US', true);
    setMetaTag('og:type', seo.ogType, true);
    setMetaTag('og:title', seo.ogTitle, true);
    setMetaTag('og:description', seo.ogDescription, true);
    setMetaTag('og:url', seo.ogUrl, true);
    setMetaTag('og:image', seo.ogImage, true);
    removeMetaTag('og:image:url', true);
    setMetaTag('og:image:secure_url', seo.ogImageSecureUrl, true);
    setMetaTag('og:image:type', seo.ogImageType, true);
    setMetaTag('og:image:width', seo.ogImageWidth, true);
    setMetaTag('og:image:height', seo.ogImageHeight, true);
    setMetaTag('og:image:alt', seo.ogImageAlt, true);

    // 5. Twitter / X Meta Tags
    setMetaTag('twitter:card', seo.twitterCard);
    setMetaTag('twitter:title', seo.twitterTitle);
    setMetaTag('twitter:description', seo.twitterDescription);
    setMetaTag('twitter:image', seo.twitterImage);
    setMetaTag('twitter:image:alt', seo.twitterImageAlt);

    // 6. JSON-LD Structured Data
    const structuredDataPayload = buildStructuredData(seo);

    // Reuse a single JSON-LD script element and remove any duplicate scripts
    const existingScripts = document.querySelectorAll('script#seo-structured-data');
    let scriptEl = existingScripts[0] as HTMLScriptElement | undefined;
    for (let i = 1; i < existingScripts.length; i++) {
      existingScripts[i].remove();
    }

    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'seo-structured-data';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(structuredDataPayload);

  }, [currentPath]);

  return null;
};
