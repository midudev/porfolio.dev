import { ui, defaultLocale, type Locale, type TranslationKey } from './translations'

export { defaultLocale, type Locale } from './translations'

export function useTranslations(locale: string | undefined) {
  const lang = (locale && locale in ui ? locale : defaultLocale) as Locale
  return function t(key: TranslationKey): string {
    return ui[lang][key] ?? ui[defaultLocale][key] ?? key
  }
}

export function localePath(path: string, locale: string | undefined): string {
  if (!locale || locale === defaultLocale) return path
  return `/${locale}${path}`
}

export function getAlternatePath(pathname: string): { locale: Locale; path: string } {
  for (const locale of Object.keys(ui) as Locale[]) {
    if (locale === defaultLocale) continue
    if (pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`) {
      const cleanPath = pathname.slice(locale.length + 1) || '/'
      return { locale: defaultLocale, path: cleanPath }
    }
  }
  return { locale: 'es', path: `/es${pathname === '/' ? '' : pathname}` || '/es' }
}

export function getLocaleFromPath(pathname: string): Locale {
  for (const locale of Object.keys(ui) as Locale[]) {
    if (locale === defaultLocale) continue
    if (pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`) {
      return locale
    }
  }
  return defaultLocale
}

export function getCanonicalPath(pathname: string): string {
  for (const locale of Object.keys(ui) as Locale[]) {
    if (locale === defaultLocale) continue
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1)
    if (pathname === `/${locale}`) return '/'
  }
  return pathname
}

export function getOgLocale(locale: string | undefined): string {
  const localeMap: Record<string, string> = { en: 'en_US', es: 'es_ES' }
  return localeMap[locale ?? defaultLocale] ?? 'en_US'
}
