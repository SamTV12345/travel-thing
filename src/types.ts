export const LANG_CODES = ['en', 'de', 'fr', 'es', 'it', 'ja'] as const
export type LangCode = (typeof LANG_CODES)[number]

export const TEMPLATES = ['modern', 'passport', 'boarding', 'minimal'] as const
export type Template = (typeof TEMPLATES)[number]

export type LabelData = {
  name: string
  street: string
  postal: string
  city: string
  country: string
  phone: string
  email: string
  note: string
  langs: LangCode[]
}

export type LangMeta = {
  lang: string
  flag: string
  short: string
}

export const FOUND_PHRASES: Record<LangCode, LangMeta> = {
  en: { lang: 'English', flag: '🇬🇧', short: 'If found, please return to:' },
  de: { lang: 'Deutsch', flag: '🇩🇪', short: 'Bei Fund bitte zurücksenden an:' },
  fr: { lang: 'Français', flag: '🇫🇷', short: 'En cas de perte, retourner à :' },
  es: { lang: 'Español', flag: '🇪🇸', short: 'Si se encuentra, devolver a:' },
  it: { lang: 'Italiano', flag: '🇮🇹', short: 'Se trovato, restituire a:' },
  ja: { lang: '日本語', flag: '🇯🇵', short: 'お手数ですが、ご返送ください' },
}
