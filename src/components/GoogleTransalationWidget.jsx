'use client'
import { useEffect } from 'react'

export default function Translation() {
  useEffect(() => {
    if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_NODE_ENV === 'development') return

    import('translation-widget').then(({ default: TranslationWidget }) => {
      console.log('translation widget loaded')
      TranslationWidget(
        'pk_e2483e31383eca1eb509aceea33a8fa15161530ad2a0822fe78e1e775d14f91975da0b4b929519595205ad85a60d026e15584c3e03f8e6a52268a23e7ac7867c024xy7NVnUrdkJmxL2VsK',
        {
          showUI: true,
          pageLanguage: 'en',
          position: 'bottom-right',
          autoDetectLanguage: false,
          language: 'pt-PT',
          //   languages: [
          //     { code: 'en', name: 'English' },
          //     { code: 'pt-PT', name: 'Portuguese (Portugal)' }
          //   ]
        }
      )

      // Add margin-top: 10pc to the widget container
      const style = document.createElement('style')

      style.innerHTML = '.translation-widget-container { margin-top: 10pc !important; }'
      document.head.appendChild(style)
    })
  }, [])

  return null
}
