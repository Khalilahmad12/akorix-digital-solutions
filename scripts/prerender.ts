import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_VALID_ROUTES, normalizePathname } from '../src/utils/routes';
import { getPageSEO, type PageSEO } from '../src/components/seo/seoData';
import { buildStructuredData } from '../src/components/seo/structuredData';

const ROBOTS_INDEX_DIRECTIVE =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const ROBOTS_NOINDEX_DIRECTIVE = 'noindex, nofollow';

/**
 * Escapes text for safe use inside HTML elements and double-quoted attributes.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Safely serializes JSON-LD for embedding inside a <script> tag.
 * Escapes '<' as '\u003c' so sequences like '</script>' or '<!--' cannot break
 * out of the script element while keeping the payload valid JSON.
 */
export function serializeJsonLd(payload: unknown): string {
  return JSON.stringify(payload, null, 2).replace(/</g, '\\u003c');
}

function replaceRequiredTag(
  html: string,
  pattern: RegExp,
  replacement: string,
  label: string
): string {
  if (!pattern.test(html)) {
    throw new Error(`Prerender template is missing expected ${label} tag.`);
  }
  return html.replace(pattern, () => replacement);
}

/**
 * Injects route-specific <head> metadata and JSON-LD into a built Vite
 * index.html template without touching body content, assets, or scripts.
 */
export function renderRouteHtml(templateHtml: string, seo: PageSEO): string {
  let html = templateHtml;

  // Remove obsolete or redundant tags if ever present in template
  html = html.replace(/^[ \t]*<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>\r?\n?/gim, '');
  html = html.replace(/^[ \t]*<meta\s+property="og:image:url"\s+content="[^"]*"\s*\/?>\r?\n?/gim, '');

  // Primary <title>
  html = replaceRequiredTag(
    html,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(seo.title)}</title>`,
    '<title>'
  );

  // Standard meta tags
  html = replaceRequiredTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    'meta[name="description"]'
  );

  const robotsContent = seo.noindex
    ? ROBOTS_NOINDEX_DIRECTIVE
    : ROBOTS_INDEX_DIRECTIVE;
  html = replaceRequiredTag(
    html,
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${robotsContent}" />`,
    'meta[name="robots"]'
  );

  // Canonical link (omit entirely for noindex routes)
  const canonicalPattern = /^[ \t]*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\r?\n?/im;
  if (seo.noindex) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\r?\n?/gi,
      ''
    );
  } else {
    html = replaceRequiredTag(
      html,
      canonicalPattern,
      `    <link rel="canonical" href="${escapeHtml(seo.canonical)}" />\n`,
      'link[rel="canonical"]'
    );
  }

  // Open Graph tags
  const ogTags: Array<[string, string]> = [
    ['og:type', seo.ogType],
    ['og:site_name', seo.ogSiteName],
    ['og:url', seo.ogUrl],
    ['og:title', seo.ogTitle],
    ['og:description', seo.ogDescription],
    ['og:image', seo.ogImage],
    ['og:image:secure_url', seo.ogImageSecureUrl],
    ['og:image:type', seo.ogImageType],
    ['og:image:width', seo.ogImageWidth],
    ['og:image:height', seo.ogImageHeight],
    ['og:image:alt', seo.ogImageAlt],
  ];

  for (const [property, value] of ogTags) {
    html = replaceRequiredTag(
      html,
      new RegExp(`<meta\\s+property="${property}"\\s+content="[^"]*"\\s*\\/?>`, 'i'),
      `<meta property="${property}" content="${escapeHtml(value)}" />`,
      `meta[property="${property}"]`
    );
  }

  // Twitter / X Card tags
  const twitterTags: Array<[string, string]> = [
    ['twitter:card', seo.twitterCard],
    ['twitter:title', seo.twitterTitle],
    ['twitter:description', seo.twitterDescription],
    ['twitter:image', seo.twitterImage],
    ['twitter:image:alt', seo.twitterImageAlt],
  ];

  for (const [name, value] of twitterTags) {
    html = replaceRequiredTag(
      html,
      new RegExp(`<meta\\s+name="${name}"\\s+content="[^"]*"\\s*\\/?>`, 'i'),
      `<meta name="${name}" content="${escapeHtml(value)}" />`,
      `meta[name="${name}"]`
    );
  }

  // JSON-LD structured data built via shared helper
  const structuredData = buildStructuredData(seo);
  const jsonLdScript = `<script type="application/ld+json" id="seo-structured-data">\n${serializeJsonLd(structuredData)}\n    </script>`;

  html = replaceRequiredTag(
    html,
    /<script\s+type="application\/ld\+json"\s+id="seo-structured-data">[\s\S]*?<\/script>/i,
    jsonLdScript,
    'script#seo-structured-data'
  );

  return html;
}

/**
 * Resolves the output HTML file path inside distDir for a given valid route.
 */
export function getOutputPath(distDir: string, route: string): string {
  const normalized = normalizePathname(route);
  if (normalized === '/') {
    return path.join(distDir, 'index.html');
  }
  const segments = normalized.slice(1).split('/').filter(Boolean);
  return path.join(distDir, ...segments, 'index.html');
}

/**
 * Prerenders head-only HTML files for every route in ALL_VALID_ROUTES
 * using the built dist/index.html template.
 */
export function prerender(distDir: string = path.resolve(process.cwd(), 'dist')): string[] {
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(
      `Missing Vite build template at ${templatePath}. Run "vite build" first.`
    );
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');
  const generatedFiles: string[] = [];

  for (const route of ALL_VALID_ROUTES) {
    const seo = getPageSEO(route);
    const renderedHtml = renderRouteHtml(templateHtml, seo);
    const outputPath = getOutputPath(distDir, route);

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, renderedHtml, 'utf-8');
    generatedFiles.push(path.relative(process.cwd(), outputPath));
  }

  return generatedFiles;
}

const currentFile = fileURLToPath(import.meta.url);
const invokedFile = process.argv[1] ? path.resolve(process.argv[1]) : '';

if (invokedFile === currentFile) {
  const files = prerender();
  console.log(`Prerendered ${files.length} route HTML files:`);
  for (const file of files) {
    console.log(`  - ${file}`);
  }
}
