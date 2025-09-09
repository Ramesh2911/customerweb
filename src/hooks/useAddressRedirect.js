'use client'

import { useEffect } from 'react'

import { useRouter } from 'next/navigation'

/**
 * Custom hook to check if user has a valid address with coordinates
 * Redirects to sign-in if no valid address is found
 */
export const useAddressRedirect = () => {
  const router = useRouter()

  useEffect(() => {
    const checkUserAddress = () => {
      try {
        // Get tokenData from localStorage
        const tokenData = localStorage.getItem('tokenData')

        if (!tokenData) {
          console.log('No token data found, redirecting to sign-in')
          router.push('/sign-in')

          return
        }

        const parsedTokenData = JSON.parse(tokenData)

        // Check if user has valid coordinates in tokenData
        // Look for userLatitude/userLongitude (from user location) OR addresses array
        const hasUserCoordinates =
          parsedTokenData.userLatitude &&
          parsedTokenData.userLongitude &&
          parseFloat(parsedTokenData.userLatitude) !== 0 &&
          parseFloat(parsedTokenData.userLongitude) !== 0

        const hasValidAddress =
          parsedTokenData.addresses &&
          Array.isArray(parsedTokenData.addresses) &&
          parsedTokenData.addresses.some(addr => {
            const lat = parseFloat(addr.latitude || addr.lat || addr.user_latitude || 0)
            const lng = parseFloat(addr.longitude || addr.lng || addr.user_longitude || 0)

            return !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0
          })

        // User is valid if they have either user coordinates OR a valid address
        if (!hasUserCoordinates && !hasValidAddress) {
          console.log('No valid location data found (no user coordinates or addresses), redirecting to sign-in')
          router.push('/sign-in')

          return
        }

        console.log('Valid location data found, user can continue')
      } catch (error) {
        console.error('Error checking user address:', error)
        router.push('/sign-in')
      }
    }

    // Check immediately
    checkUserAddress()

    // Listen for localStorage changes (when tokenData is updated)
    const handleStorageChange = e => {
      if (e.key === 'tokenData') {
        checkUserAddress()
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [router])
}

/**
 * Component wrapper that checks for valid address before rendering children
 */
export const AddressGuard = ({ children }) => {
  useAddressRedirect()

  return children
}

export default useAddressRedirect
