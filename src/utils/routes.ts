import { SERVICES_DATA, getServiceBySlug } from '../data/services';
import { Service } from '../types';

export const VALID_STATIC_ROUTES = [
  '/',
  '/about',
  '/services',
  '/projects',
  '/process',
  '/contact',
] as const;

export const VALID_SERVICE_ROUTES = SERVICES_DATA.map(
  (service) => `/services/${service.slug}`
);

export const ALL_VALID_ROUTES = [
  ...VALID_STATIC_ROUTES,
  ...VALID_SERVICE_ROUTES,
];

/**
 * Normalizes a URL pathname by stripping query/hash fragments,
 * collapsing duplicate slashes, and removing trailing slashes (except '/').
 */
export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const withoutQueryOrHash = pathname.split('?')[0].split('#')[0];
  const collapsed = withoutQueryOrHash.replace(/\/{2,}/g, '/');
  if (!collapsed || collapsed === '/') return '/';
  const trimmed = collapsed.replace(/\/+$/, '');
  return trimmed || '/';
}

/**
 * Returns the matching Service object if pathname is a valid /services/:slug route.
 */
export function getValidServiceFromPath(pathname: string): Service | undefined {
  const clean = normalizePathname(pathname);
  if (!clean.startsWith('/services/')) return undefined;
  const slug = clean.slice('/services/'.length);
  if (!slug || slug.includes('/')) return undefined;
  return getServiceBySlug(slug);
}

/**
 * Checks whether a pathname corresponds to a real page in the application.
 */
export function isValidRoute(pathname: string): boolean {
  const clean = normalizePathname(pathname);
  if ((VALID_STATIC_ROUTES as readonly string[]).includes(clean)) {
    return true;
  }
  return Boolean(getValidServiceFromPath(clean));
}
