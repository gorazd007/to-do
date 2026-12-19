import { useLanguage } from '../context/useLanguage'
import { t } from '../i18n/t'
import type { LanguageName } from '../types/task'

const LANGUAGES: LanguageName[] = ['sl', 'en']

// Switches the UI between Slovenian and English, with Slovenian first.
export function LanguageToggle() {
  const { locale, setLanguage } = useLanguage()

  return (
    <div className="language-toggle" role="group" aria-label={t('language.label')}>
      {LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          className={locale === language ? 'is-active' : undefined}
          aria-pressed={locale === language}
          aria-label={t(language === 'sl' ? 'language.sl' : 'language.en')}
          onClick={() => setLanguage(language)}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
