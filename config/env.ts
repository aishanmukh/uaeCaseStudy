/**
 * Test environment and language configuration.
 * Set TEST_LANG=en or TEST_LANG=ar to run tests in a specific language.
 */
export const TEST_LANG = (process.env.TEST_LANG ?? 'en').toLowerCase() as 'en' | 'ar';

export const BASE_URL = process.env.BASE_URL ?? 'https://beta-ask.u.ae';

export const LOCALE_PATHS = {
  en: '/en/uask',
  ar: '/ar/uask',
} as const;

export function getBasePath(): string {
  return LOCALE_PATHS[TEST_LANG] ?? LOCALE_PATHS.en;
}

export function getFullBaseUrl(): string {
  return `${BASE_URL}${getBasePath()}`;
}
