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

    const addHideTranslateBarStyles = () => {
      if (document.getElementById('hide-translate-bar-styles')) return

      const style = document.createElement('style')

      style.id = 'hide-translate-bar-styles'
      style.textContent = `
      /* Hide Google Translate notification for translate rating */
      .VIpgJd-yAWNEb-hvhgNd {
        display:none;
      }

        .VIpgJd-yAWNEb-hvhgNd {
        display:none;
        }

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
        .VIpgJd-ZVi9od-ORHb-OEVmcd {
          opacity: 0 !important;
          z-index: 0 !important;
        }
        
        /* Custom Google Translate widget styling */
        div#google_translate_element div.goog-te-gadget-simple {
          background-color: transparent !important;
          border: 1px solid #ccc !important;
          font-size: 16px !important;
          padding-left: 6px !important;
          padding-right: 6px !important;
          border-radius: 10px !important;
          overflow: hidden !important;
        }
        
        div#google_translate_element div.goog-te-gadget-simple img {
          display: none !important;
        }
        
        /* Custom dropdown styling */
        div.VIpgJd-ZVi9od-vH1Gmf table {
          padding: 0 !important;
        }
        
        div.VIpgJd-ZVi9od-vH1Gmf table tbody tr td a div span.indicator {
          display: none !important;
        }
        
        div.VIpgJd-ZVi9od-vH1Gmf table tbody tr td a.VIpgJd-ZVi9od-vH1Gmf-ibnC6b div {
          padding: 10px !important;
        }
        
        .VIpgJd-ZVi9od-vH1Gmf-ibnC6b, 
        div.VIpgJd-ZVi9od-vH1Gmf table tbody tr td a.VIpgJd-ZVi9od-vH1Gmf-ibnC6b-gk6SMd div {
          background: #dc3173 !important;
          color: white !important;
        }
        
        .VIpgJd-ZVi9od-vH1Gmf-ibnC6b:active div {
          color: #01010a !important;
          background: #FFF !important;
          font-weight: 600 !important;
        }
        
        .VIpgJd-ZVi9od-aZ2wEe-wOHMyf {
          display: none !important;
        }
        /* Force the dropdown menu to stay in place */
        .goog-te-menu-frame {
          position: absolute !important;
          top: 40px !important; /* adjust depending on where your button is */
          left: 0 !important;
          z-index: 9999 !important;
          box-shadow: 0 4px 8px rgba(0,0,0,0.15) !important;
          border-radius: 8px !important;
        }

        /* Additional styling for better integration */
        .goog-te-gadget-simple {
          border-radius: 8px !important;
          font-family: inherit !important;
        }
        
        .goog-te-combo {
          background-color: #f8f9fa !important;
          border: 1px solid #dee2e6 !important;
          border-radius: 6px !important;
          padding: 8px 12px !important;
          font-size: 14px !important;
          color: #495057 !important;
          cursor: pointer !important;
        }
        
        .goog-te-combo:focus {
          outline: none !important;
          border-color: #dc3173 !important;
          box-shadow: 0 0 0 0.2rem rgba(220, 49, 115, 0.25) !important;
        }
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

    // Apply styles first
    addHideTranslateBarStyles()

    // Then add the script
    addGoogleTranslateScript()

    // Cleanup function
    return () => {
      // Clean up any intervals or event listeners if needed
      const style = document.getElementById('hide-translate-bar-styles')

      if (style) {
        style.remove()
      }
    }
  }, [])

  return <div id='google_translate_element' />
}

export default GoogleTranslate
