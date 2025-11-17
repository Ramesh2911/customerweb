'use client'

import { useEffect } from 'react'

import { useRouter } from 'next/navigation'

/**
 * Custom hook to check if user is already logged in and redirect to home page
 * Use this hook on login, register, and sign-in pages to prevent logged-in users from accessing them
 */
export const useAuthRedirect = () => {
  const router = useRouter()

  useEffect(() => {
    const checkAuthAndRedirect = () => {
      try {
        // Get tokenData from localStorage
        const tokenData = localStorage.getItem('tokenData')

        if (tokenData) {
          const parsedTokenData = JSON.parse(tokenData)

          // Check if user is logged in
          if (parsedTokenData.userLoggedIn === true) {
            console.log('User is already logged in, redirecting to home page')
            router.push('/')

            return
          }
        }

        console.log('User not logged in, allowing access to auth page')
      } catch (error) {
        console.error('Error checking authentication status:', error)

        // If there's an error parsing tokenData, clear it and allow access
        try {
          localStorage.removeItem('tokenData')
        } catch (clearError) {
          console.error('Error clearing corrupted token data:', clearError)
        }
      }
    }

    // Check immediately
    checkAuthAndRedirect()

    // Listen for localStorage changes (when tokenData is updated)
    const handleStorageChange = e => {
      if (e.key === 'tokenData') {
        checkAuthAndRedirect()
      }
    }

    // Listen for custom tokenUpdated events
    const handleTokenUpdate = () => {
      checkAuthAndRedirect()
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('tokenUpdated', handleTokenUpdate)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('tokenUpdated', handleTokenUpdate)
    }
  }, [router])
}

/**
 * Component wrapper that checks for existing authentication before rendering children
 * Redirects to home page if user is already logged in
 */
export const AuthGuard = ({ children }) => {
  useAuthRedirect()

  return children
}

export default useAuthRedirect
