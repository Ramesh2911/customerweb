'use client'

import { useEffect } from 'react'

const useTailwindDarkMode = mode => {
  useEffect(() => {
    const root = document.documentElement

    if (mode === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [mode])
}

export default useTailwindDarkMode
