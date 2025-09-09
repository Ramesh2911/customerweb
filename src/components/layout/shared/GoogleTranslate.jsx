import { useEffect } from 'react'

const GoogleTranslate = () => {
  useEffect(() => {
    const LANGUAGE_KEY = 'selectedLanguage'

    const applySavedLanguage = () => {
      const savedLang = localStorage.getItem(LANGUAGE_KEY)

      if (savedLang) {
        const interval = setInterval(() => {
          const select = document.querySelector('.goog-te-combo')

          if (select) {
            select.value = savedLang
            select.dispatchEvent(new Event('change'))
            clearInterval(interval)
          }
        }, 500)
      }
    }

    const observeLanguageChange = () => {
      const interval = setInterval(() => {
        const select = document.querySelector('.goog-te-combo')

        if (select) {
          select.addEventListener('change', () => {
            localStorage.setItem(LANGUAGE_KEY, select.value)
          })
          clearInterval(interval)
        }
      }, 500)
    }

    const loadGoogleTranslate = () => {
      if (window.google && window.google.translate && window.google.translate.TranslateElement) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',

            //includedLanguages: 'en,pt,pt-PT,pt-BR,',
            includedLanguages: 'en,pt-PT',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false
          },
          'google_translate_element'
        )
        applySavedLanguage()
        observeLanguageChange()
      }
    }

    const addGoogleTranslateScript = () => {
      const existingScript = document.getElementById('google-translate-script')

      if (existingScript) {
        loadGoogleTranslate()

        return
      }

      const script = document.createElement('script')

      script.id = 'google-translate-script'
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
      script.async = true
      document.body.appendChild(script)

      window.googleTranslateElementInit = loadGoogleTranslate
    }

    // Add the script
    addGoogleTranslateScript()

    // Cleanup function
    return () => {
      // Clean up any intervals or event listeners if needed
    }
  }, [])

  return <div id='google_translate_element' />
}

export default GoogleTranslate
