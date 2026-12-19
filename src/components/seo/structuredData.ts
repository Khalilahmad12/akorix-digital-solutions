import { BRAND_NAME, SITE_URL, type PageSEO } from './seoData';

export interface StructuredDataNode {
  '@type': string;
  '@id'?: string;
  [key: string]: unknown;
}

export interface StructuredDataPayload {
  '@context': 'https://schema.org';
  '@graph': StructuredDataNode[];
}

const CANONICAL_ROOT_URL = `${SITE_URL}/`;
const ORGANIZATION_ID = `${CANONICAL_ROOT_URL}#organization`;
const WEBSITE_ID = `${CANONICAL_ROOT_URL}#website`;

/**
 * Builds a Schema.org JSON-LD @graph payload for a given PageSEO object.
 * Pure, framework-agnostic, and free of browser APIs so it can run safely in
 * both client-side React components (SEOHead.tsx) and Node build scripts
 * (scripts/prerender.ts).
 */
export function buildStructuredData(seo: PageSEO): StructuredDataPayload {
  const isNoindex = Boolean(seo.noindex);
  const pageUrl = isNoindex
    ? seo.ogUrl?.trim() || undefined
    : seo.canonical?.trim() || undefined;

  const hasValidBreadcrumbs =
    Array.isArray(seo.breadcrumbs) && seo.breadcrumbs.length > 0;
  const breadcrumbId =
    hasValidBreadcrumbs && pageUrl ? `${pageUrl}#breadcrumb` : undefined;

  const organizationNode: StructuredDataNode = {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: BRAND_NAME,
    alternateName: 'AKorix Digital',
    url: CANONICAL_ROOT_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${CANONICAL_ROOT_URL}android-chrome-512x512.png`,
      width: 512,
      height: 512,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+92-346-1764101',
        contactType: 'customer service',
        email: 'khalilahmad.developer.@gmail.com',
        availableLanguage: ['English', 'Urdu'],
      },
    ],
    sameAs: [
      'https://www.linkedin.com/company/akorix-digital-solutions',
      'https://www.facebook.com/akorixdigitalsolutions',
      'https://www.instagram.com/akorixdigitalsolutions/',
    ],
  };

  const websiteNode: StructuredDataNode = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: CANONICAL_ROOT_URL,
    name: BRAND_NAME,
    description: 'Modern Digital Solutions & Web Development Agency',
    publisher: {
      '@id': ORGANIZATION_ID,
    },
  };

  const webPageNode: StructuredDataNode = {
    '@type': 'WebPage',
    ...(pageUrl ? { '@id': `${pageUrl}#webpage`, url: pageUrl } : {}),
    name: seo.title,
    description: seo.description,
    isPartOf: {
      '@id': WEBSITE_ID,
    },
    ...(breadcrumbId ? { breadcrumb: { '@id': breadcrumbId } } : {}),
  };

  const graph: StructuredDataNode[] = [
    organizationNode,
    websiteNode,
    webPageNode,
  ];

  if (hasValidBreadcrumbs) {
    const breadcrumbNode: StructuredDataNode = {
      '@type': 'BreadcrumbList',
      ...(breadcrumbId ? { '@id': breadcrumbId } : {}),
      itemListElement: seo.breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: item.url,
      })),
    };
    graph.push(breadcrumbNode);
  }

  // Only emit Service schema for indexable service routes with valid serviceData
  const isValidServiceRoute =
    !isNoindex &&
    seo.schemaType === 'Service' &&
    Boolean(seo.serviceData?.name?.trim()) &&
    Boolean(seo.serviceData?.serviceType?.trim()) &&
    Boolean(seo.serviceData?.description?.trim()) &&
    Boolean(pageUrl);

  if (isValidServiceRoute && seo.serviceData && pageUrl) {
    const serviceNode: StructuredDataNode = {
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: seo.serviceData.name,
      serviceType: seo.serviceData.serviceType,
      description: seo.serviceData.description,
      url: pageUrl,
      provider: {
        '@id': ORGANIZATION_ID,
      },
    };
    graph.push(serviceNode);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
