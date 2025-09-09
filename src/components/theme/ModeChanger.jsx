'use client'

// React Imports
import { useEffect } from 'react'

// MUI Imports
import { useColorScheme } from '@mui/material/styles'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import useTailwindDarkMode from '@core/hooks/useTailwindDarkMode'

const ModeChanger = () => {
  const { setMode } = useColorScheme()
  const { settings } = useSettings()

  // ✅ Always call hooks at the top level
  useTailwindDarkMode(settings.mode)

  useEffect(() => {
    if (settings.mode) {
      setMode(settings.mode)
    }
  }, [settings.mode, setMode])

  return null
}

export default ModeChanger
