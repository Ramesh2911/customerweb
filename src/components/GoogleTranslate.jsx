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
            //pageLanguage: 'en',
            //includedLanguages: 'en,ar,hy,eu,bs,bg,ca,hr,fr,ka,it,kk,ky,pl,pt,ro,ru,sr,es,uk',
            //includedLanguages: 'en,ar,hy,eu,bs,bg,ca,hr,fr,ka,it,kk,ky,pl,pt,ro,ru,sr,es,uk',
            //includedLanguages: 'en,en-GB,pt-PT,pt,pt-BR,',
            includedLanguages: 'en,en-GB,pt-PT,pt,',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
          },
          'google_translate_element'
        )
        applySavedLanguage()
        observeLanguageChange()
      }
    }

    const addHideTranslateBarStyles = () => {
      if (document.getElementById('hide-translate-bar-styles')) return

      const style = document.createElement('style')

      style.id = 'hide-translate-bar-styles'
      style.textContent = `
        /* Hide Google Translate notification bar */
        .goog-te-banner-frame.skiptranslate {
          display: none !important;
        }
        
        /* Hide the "Translated into" notification */
        .goog-te-banner-frame {
          display: none !important;
        }
        
        /* Prevent body from being pushed down */
        body {
          top: 0px !important;
        }
        
        /* Hide other Google Translate UI elements */
        .goog-te-spinner {
          display: none !important;
        }
        
        .goog-tooltip {
          display: none !important;
        }
        
        /* Hide text highlighting */
        .goog-text-highlight {
          background: none !important;
          box-shadow: none !important;
        }
        
        /* Hide Google Translate widget */
        // .VIpgJd-ZVi9od-ORHb-OEVmcd {
        //   opacity: 0 !important;
        //   z-index: 0 !important;
        // }
        
        /* Custom Google Translate widget styling */
        // div#google_translate_element div.goog-te-gadget-simple {
        //   background-color: transparent !important;
        //   border: 1px solid #ccc !important;
        //   font-size: 16px !important;
        //   padding-left: 6px !important;
        //   padding-right: 6px !important;
        //   border-radius: 10px !important;
        //   overflow: hidden !important;
        // }
        //    div#google_translate_element div.goog-te-gadget-simple img{
        //     display: none !important;
        //   }
        //  div.VIpgJd-ZVi9od-vH1Gmf table{
        //  padding: 0 !important;
        //  }
        //  div.VIpgJd-ZVi9od-vH1Gmf table tbody tr td a div span.indicator {
        //    display: none !important;
        //  }
        //    div.VIpgJd-ZVi9od-vH1Gmf table tbody tr td a.VIpgJd-ZVi9od-vH1Gmf-ibnC6b div {
        //     padding: 10px !important;
        //   }
        //    .VIpgJd-ZVi9od-vH1Gmf-ibnC6b, div.VIpgJd-ZVi9od-vH1Gmf table tbody tr td a.VIpgJd-ZVi9od-vH1Gmf-ibnC6b-gk6SMd div {
        //     background: #dc3173 !important;
        //     color: white !important;
        //   }
        //     .VIpgJd-ZVi9od-vH1Gmf-ibnC6b:active div {
        //         color: #01010a!important;
        //         background: #FFF!important;
        //         font-weight: 600!important;
        //     }
        //     .VIpgJd-ZVi9od-aZ2wEe-wOHMyf {
        //         display: none !important;
        //     }
      `
      document.head.appendChild(style)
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

    addGoogleTranslateScript()
  }, [])

  return <div id='google_translate_element' />
}

export default GoogleTranslate
