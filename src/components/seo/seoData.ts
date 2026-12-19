import { normalizePathname, getValidServiceFromPath } from '../../utils/routes';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface PageSEO {
  title: string;
  description: string;
  keywords: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageUrl: string;
  ogImageSecureUrl: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogImageType: string;
  ogImageAlt: string;
  ogUrl: string;
  ogType: string;
  ogSiteName: string;
  twitterCard: 'summary_large_image' | 'summary';
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
  breadcrumbs: BreadcrumbItem[];
  noindex?: boolean;
  schemaType?: string;
  serviceData?: {
    name: string;
    description: string;
    serviceType: string;
    price?: number;
    deliverables?: string[];
  };
}

export const BRAND_NAME = 'AKorix Digital Solutions';
export const OFFICIAL_PRODUCTION_URL = 'https://akorixdigitalsolutions.com';

export function resolveBaseUrl(customBaseUrl?: string): string {
  if (customBaseUrl && customBaseUrl.trim() !== '') {
    return customBaseUrl.trim().replace(/\/$/, '');
  }

  // Always use the official canonical production URL for canonical, metadata, and schema tags
  return OFFICIAL_PRODUCTION_URL;
}

export const SITE_URL = OFFICIAL_PRODUCTION_URL;
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

// Tailored service metadata mapping
const SERVICE_SEO_MAP: Record<string, {
  title: string;
  description: string;
  keywords: string;
}> = {
  'web-development': {
    title: `Web Development Services | ${BRAND_NAME}`,
    description: 'Custom full-stack web development services built with React, Next.js, and modern tech for speed, security, and SEO readiness.',
    keywords: 'Web Development Services, Custom Website Development, Full-Stack Web Development, React Web Development, Next.js Development',
  },
  'ui-ux': {
    title: `UI/UX Design Services | ${BRAND_NAME}`,
    description: 'Human-centered UI/UX design services, interactive prototypes, and scalable Figma design systems built to improve usability and conversion.',
    keywords: 'UI/UX Design Services, Website UI/UX Design, User Interface Design, User Experience Design, Figma Design Systems, Interactive Prototyping',
  },
  'ecommerce': {
    title: `E-Commerce Website Development | ${BRAND_NAME}`,
    description: 'Custom e-commerce website development with Shopify, WooCommerce, or headless checkout designed for secure payments and higher online sales.',
    keywords: 'E-Commerce Website Development, Online Store Development, WooCommerce Development, Shopify E-Commerce, Custom Checkout',
  },
  'wordpress': {
    title: `WordPress Website Development | ${BRAND_NAME}`,
    description: 'Custom WordPress themes, Elementor and Gutenberg builds, and secure CMS solutions tailored for performance, search visibility, and easy editing.',
    keywords: 'WordPress Website Development, Custom WordPress Themes, Elementor Development, Gutenberg Builds, WordPress CMS',
  },
  'shopify': {
    title: `Shopify Development Services | ${BRAND_NAME}`,
    description: 'Custom Shopify storefronts, theme customizations, and private app integrations built for fast page loads and smooth e-commerce conversion.',
    keywords: 'Shopify Development Services, Custom Shopify Storefronts, Shopify Theme Customization, Shopify App Integration',
  },
  'app-development': {
    title: `Mobile App Development Services | ${BRAND_NAME}`,
    description: 'Cross-platform iOS and Android mobile app development with React Native and modern backends designed for fluid performance and usability.',
    keywords: 'Mobile App Development Services, iOS App Development, Android App Development, Cross-Platform Apps, React Native Development',
  },
  'seo': {
    title: `SEO & Technical SEO Services | ${BRAND_NAME}`,
    description: 'Technical, on-page, and off-page SEO services, keyword research, and site audits designed to improve search visibility and organic traffic.',
    keywords: 'SEO Services, Technical SEO Services, On-Page SEO, Off-Page SEO, Keyword Research, SEO Audit',
  },
  'digital-marketing': {
    title: `Digital Marketing Services | ${BRAND_NAME}`,
    description: 'Data-driven digital marketing campaigns, social media ads, and PPC funnels designed to attract qualified leads and support measurable ROI.',
    keywords: 'Digital Marketing Services, Social Media Ads, PPC Campaigns, Lead Generation, Digital Marketing Strategy',
  },
  'graphics-design': {
    title: `Graphic Design Services | ${BRAND_NAME}`,
    description: 'Visual branding, logo design, social media kits, and marketing materials crafted to give your business a clear, cohesive brand identity.',
    keywords: 'Graphic Design Services, Visual Branding, Logo Design, Social Media Kits, Marketing Materials',
  },
  'video-editing': {
    title: `Video Editing Services | ${BRAND_NAME}`,
    description: 'Professional video editing, motion graphics, color grading, and social media reels produced to keep audiences engaged across platforms.',
    keywords: 'Video Editing Services, Motion Graphics, Color Grading, Social Media Reels, Video Post Production',
  },
  'ai-automation': {
    title: `AI Automation & AI Agents | ${BRAND_NAME}`,
    description: 'Custom LLM integrations, AI chatbots, automated workflows, and agentic tools built to streamline operations and improve business efficiency.',
    keywords: 'AI Automation Services, AI Agent Development, LLM Integration, AI Chatbots, Automated Workflows',
  },
};

export function getPageSEO(pathname: string, customBaseUrl?: string): PageSEO {
  const baseUrl = resolveBaseUrl(customBaseUrl);
  const cleanPath = normalizePathname(pathname);
  const ogImage = `${baseUrl}/og-image.png`;

  // 1. Individual Service Pages (/services/:slug)
  if (cleanPath.startsWith('/services/') && cleanPath.length > '/services/'.length) {
    const service = getValidServiceFromPath(cleanPath);

    if (service) {
      const canonical = `${baseUrl}/services/${service.slug}`;
      const tailored = SERVICE_SEO_MAP[service.slug] || {
        title: `${service.name} Services | ${BRAND_NAME}`,
        description: `${BRAND_NAME} delivers ${service.name.toLowerCase()} solutions built for performance, reliability, and business growth.`,
        keywords: `${service.name}, ${BRAND_NAME}`,
      };

      return {
        title: tailored.title,
        description: tailored.description,
        keywords: tailored.keywords,
        canonical,
        ogTitle: tailored.title,
        ogDescription: tailored.description,
        ogImage,
        ogImageUrl: ogImage,
        ogImageSecureUrl: ogImage,
        ogImageWidth: '1200',
        ogImageHeight: '630',
        ogImageType: 'image/png',
        ogImageAlt: tailored.title,
        ogUrl: canonical,
        ogType: 'website',
        ogSiteName: BRAND_NAME,
        twitterCard: 'summary_large_image',
        twitterTitle: tailored.title,
        twitterDescription: tailored.description,
        twitterImage: ogImage,
        twitterImageAlt: tailored.title,
        breadcrumbs: [
          { name: 'Home', url: `${baseUrl}/` },
          { name: 'Services', url: `${baseUrl}/services` },
          { name: service.name, url: canonical },
        ],
        schemaType: 'Service',
        serviceData: {
          name: service.name,
          description: service.fullDesc || service.shortDesc,
          serviceType: service.name,
          price: service.startingPrice,
          deliverables: service.features,
        },
      };
    }
  }

  // 2. Main Page Routes
  switch (cleanPath) {
    case '/about': {
      const canonical = `${baseUrl}/about`;
      const title = `About ${BRAND_NAME} | Web & Digital Agency`;
      const description = `Learn about ${BRAND_NAME}, a digital agency focused on custom web development, UI/UX design, e-commerce, and scalable business technology.`;
      const keywords = 'About AKorix Digital Solutions, Digital Agency Team, Web Development Agency';

      return {
        title,
        description,
        keywords,
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage,
        ogImageUrl: ogImage,
        ogImageSecureUrl: ogImage,
        ogImageWidth: '1200',
        ogImageHeight: '630',
        ogImageType: 'image/png',
        ogImageAlt: title,
        ogUrl: canonical,
        ogType: 'website',
        ogSiteName: BRAND_NAME,
        twitterCard: 'summary_large_image',
        twitterTitle: title,
        twitterDescription: description,
        twitterImage: ogImage,
        twitterImageAlt: title,
        breadcrumbs: [
          { name: 'Home', url: `${baseUrl}/` },
          { name: 'About', url: canonical },
        ],
      };
    }

    case '/services': {
      const canonical = `${baseUrl}/services`;
      const title = `Professional Digital Services | ${BRAND_NAME}`;
      const description = `Explore digital services from ${BRAND_NAME}: custom web development, UI/UX design, WordPress, Shopify, mobile apps, SEO, and AI automation.`;
      const keywords = 'Digital Services, Web Development, UI/UX Design, E-Commerce, WordPress, Shopify, Mobile Apps, SEO, AI Automation';

      return {
        title,
        description,
        keywords,
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage,
        ogImageUrl: ogImage,
        ogImageSecureUrl: ogImage,
        ogImageWidth: '1200',
        ogImageHeight: '630',
        ogImageType: 'image/png',
        ogImageAlt: title,
        ogUrl: canonical,
        ogType: 'website',
        ogSiteName: BRAND_NAME,
        twitterCard: 'summary_large_image',
        twitterTitle: title,
        twitterDescription: description,
        twitterImage: ogImage,
        twitterImageAlt: title,
        breadcrumbs: [
          { name: 'Home', url: `${baseUrl}/` },
          { name: 'Services', url: canonical },
        ],
      };
    }

    case '/projects': {
      const canonical = `${baseUrl}/projects`;
      const title = `Projects & Case Studies | ${BRAND_NAME}`;
      const description = `Explore our portfolio of web applications, e-commerce stores, and digital solutions built for growing businesses. View our latest case studies.`;
      const keywords = 'AKorix Projects, Digital Portfolio, Web Development Case Studies, E-Commerce Portfolio';

      return {
        title,
        description,
        keywords,
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage,
        ogImageUrl: ogImage,
        ogImageSecureUrl: ogImage,
        ogImageWidth: '1200',
        ogImageHeight: '630',
        ogImageType: 'image/png',
        ogImageAlt: title,
        ogUrl: canonical,
        ogType: 'website',
        ogSiteName: BRAND_NAME,
        twitterCard: 'summary_large_image',
        twitterTitle: title,
        twitterDescription: description,
        twitterImage: ogImage,
        twitterImageAlt: title,
        breadcrumbs: [
          { name: 'Home', url: `${baseUrl}/` },
          { name: 'Projects', url: canonical },
        ],
      };
    }

    case '/process': {
      const canonical = `${baseUrl}/process`;
      const title = `Our Development Process | ${BRAND_NAME}`;
      const description = `Discover the step-by-step delivery process at ${BRAND_NAME}: discovery, UI/UX design, engineering, QA testing, and seamless deployment.`;
      const keywords = 'Development Process, Web Development Workflow, UI/UX Design Process, QA Testing, Project Delivery';

      return {
        title,
        description,
        keywords,
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage,
        ogImageUrl: ogImage,
        ogImageSecureUrl: ogImage,
        ogImageWidth: '1200',
        ogImageHeight: '630',
        ogImageType: 'image/png',
        ogImageAlt: title,
        ogUrl: canonical,
        ogType: 'website',
        ogSiteName: BRAND_NAME,
        twitterCard: 'summary_large_image',
        twitterTitle: title,
        twitterDescription: description,
        twitterImage: ogImage,
        twitterImageAlt: title,
        breadcrumbs: [
          { name: 'Home', url: `${baseUrl}/` },
          { name: 'Process', url: canonical },
        ],
      };
    }

    case '/contact': {
      const canonical = `${baseUrl}/contact`;
      const title = `Contact Us & Get a Quote | ${BRAND_NAME}`;
      const description = `Get in touch with ${BRAND_NAME} for a free consultation or custom project estimate. Let's discuss your web, design, or digital marketing goals.`;
      const keywords = 'Contact AKorix Digital Solutions, Free Consultation, Project Estimate, Custom Website Quote';

      return {
        title,
        description,
        keywords,
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage,
        ogImageUrl: ogImage,
        ogImageSecureUrl: ogImage,
        ogImageWidth: '1200',
        ogImageHeight: '630',
        ogImageType: 'image/png',
        ogImageAlt: title,
        ogUrl: canonical,
        ogType: 'website',
        ogSiteName: BRAND_NAME,
        twitterCard: 'summary_large_image',
        twitterTitle: title,
        twitterDescription: description,
        twitterImage: ogImage,
        twitterImageAlt: title,
        breadcrumbs: [
          { name: 'Home', url: `${baseUrl}/` },
          { name: 'Contact', url: canonical },
        ],
      };
    }

    // Home Page ('/')
    case '/': {
      const canonical = `${baseUrl}/`;
      const title = `${BRAND_NAME} | Web Development & Digital Agency`;
      const description = `AKorix Digital Solutions builds high-performance web applications, UI/UX designs, e-commerce stores, SEO strategies, and AI automations. Get a free quote today.`;
      const imageAlt = `${BRAND_NAME} — Web Development, UI/UX Design, E-Commerce, SEO & AI Automation`;

      return {
        title,
        description,
        keywords: '',
        canonical,
        ogTitle: title,
        ogDescription: description,
        ogImage,
        ogImageUrl: ogImage,
        ogImageSecureUrl: ogImage,
        ogImageWidth: '1200',
        ogImageHeight: '630',
        ogImageType: 'image/png',
        ogImageAlt: imageAlt,
        ogUrl: canonical,
        ogType: 'website',
        ogSiteName: BRAND_NAME,
        twitterCard: 'summary_large_image',
        twitterTitle: title,
        twitterDescription: description,
        twitterImage: ogImage,
        twitterImageAlt: imageAlt,
        breadcrumbs: [{ name: 'Home', url: `${baseUrl}/` }],
      };
    }

    // 404 Not Found for genuinely invalid routes
    default: {
      const canonical = `${baseUrl}/`;
      const title = `Page Not Found (404) | ${BRAND_NAME}`;
      const description = `The requested page could not be found on ${BRAND_NAME}. Explore our web development, UI/UX design, e-commerce, and digital marketing services.`;

      return {
        title,
        description,
        keywords: '',
        canonical,
        noindex: true,
        ogTitle: title,
        ogDescription: description,
        ogImage,
        ogImageUrl: ogImage,
        ogImageSecureUrl: ogImage,
        ogImageWidth: '1200',
        ogImageHeight: '630',
        ogImageType: 'image/png',
        ogImageAlt: title,
        ogUrl: `${baseUrl}${cleanPath}`,
        ogType: 'website',
        ogSiteName: BRAND_NAME,
        twitterCard: 'summary_large_image',
        twitterTitle: title,
        twitterDescription: description,
        twitterImage: ogImage,
        twitterImageAlt: title,
        breadcrumbs: [{ name: 'Home', url: `${baseUrl}/` }],
      };
    }
  }
}
