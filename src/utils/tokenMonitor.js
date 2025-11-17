/**
 * Token Monitor Utility
 * Logs all tokenData changes for debugging purposes
 */

class TokenMonitor {
  constructor() {
    this.isMonitoring = false
    this.originalSetItem = null
    this.originalRemoveItem = null
    this.originalGetItem = null

    // Only initialize in browser environment
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      this.originalSetItem = localStorage.setItem
      this.originalRemoveItem = localStorage.removeItem
      this.originalGetItem = localStorage.getItem
    }
  }

  startMonitoring() {
    // Only work in browser environment
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      console.warn('TokenMonitor: Not available in server environment')

      return
    }

    if (this.isMonitoring) return

    console.log('🔍 TokenMonitor: Starting token monitoring...')
    this.isMonitoring = true

    // Override localStorage.setItem
    localStorage.setItem = (key, value) => {
      if (key === 'tokenData') {
        console.log('🔄 TokenMonitor: tokenData SET', {
          timestamp: new Date().toISOString(),
          key,
          value: this.safeParseJSON(value),
          stackTrace: new Error().stack
        })

        // Dispatch custom event
        window.dispatchEvent(
          new CustomEvent('tokenDataChanged', {
            detail: { action: 'set', key, value: this.safeParseJSON(value) }
          })
        )
      }

      return this.originalSetItem.call(localStorage, key, value)
    }

    // Override localStorage.removeItem
    localStorage.removeItem = key => {
      if (key === 'tokenData') {
        console.log('🗑️ TokenMonitor: tokenData REMOVED', {
          timestamp: new Date().toISOString(),
          key,
          previousValue: this.safeParseJSON(this.originalGetItem.call(localStorage, key)),
          stackTrace: new Error().stack
        })

        // Dispatch custom event
        window.dispatchEvent(
          new CustomEvent('tokenDataChanged', {
            detail: {
              action: 'remove',
              key,
              previousValue: this.safeParseJSON(this.originalGetItem.call(localStorage, key))
            }
          })
        )
      }

      return this.originalRemoveItem.call(localStorage, key)
    }

    // Listen for tokenUpdated events
    window.addEventListener('tokenUpdated', () => {
      console.log('📢 TokenMonitor: tokenUpdated event triggered', {
        timestamp: new Date().toISOString(),
        currentTokenData: this.safeParseJSON(localStorage.getItem('tokenData')),
        stackTrace: new Error().stack
      })
    })

    // Listen for custom tokenDataChanged events
    window.addEventListener('tokenDataChanged', event => {
      console.log('📊 TokenMonitor: tokenDataChanged event', {
        timestamp: new Date().toISOString(),
        detail: event.detail
      })
    })

    // Monitor page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        console.log('👁️ TokenMonitor: Page became visible, current tokenData:', {
          timestamp: new Date().toISOString(),
          tokenData: this.safeParseJSON(localStorage.getItem('tokenData'))
        })
      }
    })
  }

  stopMonitoring() {
    // Only work in browser environment
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return
    }

    if (!this.isMonitoring) return

    console.log('🛑 TokenMonitor: Stopping token monitoring...')
    this.isMonitoring = false

    // Restore original methods
    if (this.originalSetItem) {
      localStorage.setItem = this.originalSetItem
    }

    if (this.originalRemoveItem) {
      localStorage.removeItem = this.originalRemoveItem
    }

    // Remove event listeners
    window.removeEventListener('tokenUpdated', this.handleTokenUpdated)
    window.removeEventListener('tokenDataChanged', this.handleTokenDataChanged)
  }

  // Get current token status
  getTokenStatus() {
    // Only work in browser environment
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return { error: 'Not available in server environment' }
    }

    const tokenData = this.safeParseJSON(localStorage.getItem('tokenData'))

    return {
      timestamp: new Date().toISOString(),
      exists: !!tokenData,
      isLoggedIn: tokenData?.userLoggedIn || false,
      userId: tokenData?.userID || null,
      userEmail: tokenData?.userEmail || null,
      fullTokenData: tokenData
    }
  }

  // Safe JSON parsing
  safeParseJSON(str) {
    try {
      return str ? JSON.parse(str) : null
    } catch (error) {
      console.warn('TokenMonitor: Failed to parse JSON:', str)

      return str
    }
  }

  // Log current status
  logCurrentStatus() {
    console.log('📋 TokenMonitor: Current Status', this.getTokenStatus())
  }

  // Track API calls that might affect token
  trackAPICall(url, method, response) {
    if (url.includes('address') || url.includes('login') || url.includes('logout')) {
      console.log('🌐 TokenMonitor: API Call tracked', {
        timestamp: new Date().toISOString(),
        url,
        method,
        status: response?.status,
        tokenBeforeCall: this.safeParseJSON(localStorage.getItem('tokenData'))
      })

      // Check token after a short delay
      setTimeout(() => {
        console.log('🕐 TokenMonitor: Token after API call', {
          url,
          tokenAfterCall: this.safeParseJSON(localStorage.getItem('tokenData'))
        })
      }, 100)
    }
  }
}

// Create singleton instance
const tokenMonitor = new TokenMonitor()

// Auto-start in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  // Delay initialization to ensure DOM is ready
  setTimeout(() => {
    tokenMonitor.startMonitoring()
  }, 1000)
}

export default tokenMonitor
