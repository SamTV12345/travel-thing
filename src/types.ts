export const LANG_CODES = ['en', 'de', 'fr', 'es', 'it', 'ja'] as const
export type LangCode = (typeof LANG_CODES)[number]

export const TEMPLATES = ['modern', 'passport', 'boarding', 'minimal'] as const
export type Template = (typeof TEMPLATES)[number]

export const PAPERS = ['a4', 'a6'] as const
export type Paper = (typeof PAPERS)[number]

export const REQUIRED_FIELDS = ['name', 'street', 'city', 'country'] as const
export type RequiredField = (typeof REQUIRED_FIELDS)[number]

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
  qr: boolean
}

export type LangMeta = {
  lang: string
  flag: string
  short: string
  stamp: string
}

export const FOUND_PHRASES: Record<LangCode, LangMeta> = {
  en: { lang: 'English', flag: '🇬🇧', short: 'If found, please return to:', stamp: 'Please return' },
  de: { lang: 'Deutsch', flag: '🇩🇪', short: 'Bei Fund bitte zurücksenden an:', stamp: 'Bitte zurück' },
  fr: { lang: 'Français', flag: '🇫🇷', short: 'En cas de perte, retourner à :', stamp: 'À renvoyer' },
  es: { lang: 'Español', flag: '🇪🇸', short: 'Si se encuentra, devolver a:', stamp: 'Devolver' },
  it: { lang: 'Italiano', flag: '🇮🇹', short: 'Se trovato, restituire a:', stamp: 'Restituire' },
  ja: { lang: '日本語', flag: '🇯🇵', short: 'お手数ですが、ご返送ください', stamp: '返送希望' },
}
