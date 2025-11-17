import { useEffect } from 'react'

/**
 * Custom hook to monitor tokenData changes
 * Use this in any component where you want to track token updates
 */
export const useTokenMonitor = (componentName = 'Unknown') => {
  useEffect(() => {
    console.log(`🎯 ${componentName}: Token monitor hook initialized`)

    // Function to log token changes
    const logTokenChange = (action, details = {}) => {
      const currentToken = localStorage.getItem('tokenData')
      let parsedToken = null

      try {
        parsedToken = currentToken ? JSON.parse(currentToken) : null
      } catch (error) {
        console.warn(`${componentName}: Failed to parse token`)
      }

      console.log(`🔄 ${componentName}: Token ${action}`, {
        timestamp: new Date().toISOString(),
        component: componentName,
        action,
        tokenExists: !!currentToken,
        isLoggedIn: parsedToken?.userLoggedIn || false,
        userId: parsedToken?.userID || null,
        ...details
      })
    }

    // Log initial state
    logTokenChange('INITIAL_CHECK')

    // Listen for tokenUpdated events
    const handleTokenUpdated = () => {
      logTokenChange('TOKEN_UPDATED_EVENT')
    }

    // Listen for storage events (changes from other tabs)
    const handleStorageChange = event => {
      if (event.key === 'tokenData') {
        logTokenChange('STORAGE_CHANGE', {
          oldValue: event.oldValue,
          newValue: event.newValue
        })
      }
    }

    // Listen for focus events (when user returns to tab)
    const handleFocus = () => {
      logTokenChange('WINDOW_FOCUS')
    }

    // Add event listeners
    window.addEventListener('tokenUpdated', handleTokenUpdated)
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('focus', handleFocus)

    // Cleanup
    return () => {
      console.log(`🛑 ${componentName}: Token monitor hook cleanup`)
      window.removeEventListener('tokenUpdated', handleTokenUpdated)
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('focus', handleFocus)
    }
  }, [componentName])

  // Return utility functions
  return {
    logCurrentToken: () => {
      const currentToken = localStorage.getItem('tokenData')

      console.log(`📋 ${componentName}: Current token status`, {
        exists: !!currentToken,
        data: currentToken ? JSON.parse(currentToken) : null
      })
    },

    trackAPICall: (url, method) => {
      console.log(`🌐 ${componentName}: API call tracked`, {
        url,
        method,
        timestamp: new Date().toISOString(),
        tokenBefore: localStorage.getItem('tokenData') ? 'exists' : 'null'
      })
    }
  }
}

export default useTokenMonitor
