'use client'

import { useSettings } from '@core/hooks/useSettings'

import useTailwindDarkMode from '@core/hooks/useTailwindDarkMode'

const ThemeWrapper = ({ children }) => {
  const { settings } = useSettings()

  useTailwindDarkMode(settings.mode)

  return <>{children}</>
}

export default ThemeWrapper
