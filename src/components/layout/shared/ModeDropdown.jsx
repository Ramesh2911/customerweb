'use client'

// React Imports
import { useRef, useState, useEffect } from 'react'

// MUI Imports
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'

const ModeDropdown = () => {
  const [tooltipOpen, setTooltipOpen] = useState(false)
  const anchorRef = useRef(null)

  const { settings, updateSettings } = useSettings()

  // 🔁 Sync dark mode class on initial mount
  useEffect(() => {
    const root = window.document.documentElement

    if (settings.mode === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [settings.mode]) // run every time settings.mode changes

  const handleToggle = () => {
    const root = window.document.documentElement

    if (settings.mode === 'dark') {
      updateSettings({ mode: 'light' })
      root.classList.remove('dark')
    } else {
      updateSettings({ mode: 'dark' })
      root.classList.add('dark')
    }
  }

  const getModeIcon = () => {
    return settings.mode === 'dark' ? 'ri-moon-clear-line' : 'ri-sun-line'
  }

  return (
    <Tooltip
      title={`${settings.mode} Mode`}
      onOpen={() => setTooltipOpen(true)}
      onClose={() => setTooltipOpen(false)}
      open={tooltipOpen}
      PopperProps={{ className: 'capitalize' }}
    >
      <IconButton ref={anchorRef} onClick={handleToggle} className='text-textPrimary bg-slate-100 dark:bg-opacity-0'>
        <i className={getModeIcon()} />
      </IconButton>
    </Tooltip>
  )
}

export default ModeDropdown
