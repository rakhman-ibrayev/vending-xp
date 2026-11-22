import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState
} from 'react'
import {
  DEFAULT_LANGUAGE,
  translations,
  type Language,
  type TranslationKey
} from './translations'

interface I18nContextValue {
  language: Language
  setLanguage: (language: Language) => void
  /** Back to the default language, for the next customer. */
  resetLanguage: () => void
  t: (key: TranslationKey) => string
  /**
   * A product's name in the current language: the Kazakh name (name_kk, set
   * in the admin panel) in Kazakh mode, otherwise the Russian name. Falls
   * back to the Russian name when there's no translation yet.
   */
  productName: (product: ProductNames | null | undefined) => string | null
}

interface ProductNames {
  name: string | null
  name_kk?: string | null
}

const I18nContext = createContext<I18nContextValue | null>(null)

const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE)

  const resetLanguage = useCallback(() => setLanguage(DEFAULT_LANGUAGE), [])

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      resetLanguage,
      t: key => translations[language][key],
      productName: product =>
        (language === 'kk' && product?.name_kk) || product?.name || null
    }),
    [language, resetLanguage]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

const useI18n = () => {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside I18nProvider')
  return context
}

export { I18nProvider, useI18n }
export {
  LANGUAGES,
  LANGUAGE_LABELS,
  type Language,
  type TranslationKey
} from './translations'
