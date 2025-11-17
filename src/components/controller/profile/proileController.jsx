'use client'
import { useState, useEffect, useCallback } from 'react'

import Link from 'next/link'

import axios from 'axios'

import { Box, Typography, Button, Card, CardContent, Container } from '@mui/material'

import Loader from '@/components/loader'

import ProfileView from '@/views/profile/profileView'

const ProfileController = () => {
  const [userId, setUserId] = useState()
  const [userData, setUserData] = useState('')
  const [token, setToken] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [address, setAddress] = useState('')
  const [allAddresses, setAllAddresses] = useState([]) // Store all user addresses
  const [addressTypes, setAddressTypes] = useState([]) // Store address types

  // Loading states
  const [loading, setLoading] = useState(false)
  const [initializing, setInitializing] = useState(true) // Add initialization loading state

  useEffect(() => {
    const loadUserData = async () => {
      try {
        setInitializing(true)

        // Log current token status (only in browser)
        if (typeof window !== 'undefined') {
          console.log('🔍 ProfileController: Loading user data...')

          // Dynamically import tokenMonitor to avoid SSR issues
          const { default: tokenMonitor } = await import('@/utils/tokenMonitor')

          tokenMonitor.logCurrentStatus()
        }

        // Small delay to ensure localStorage is ready
        await new Promise(resolve => setTimeout(resolve, 100))

        const tokenData = localStorage.getItem('tokenData')

        console.log('🔍 ProfileController: Retrieved tokenData from localStorage:', tokenData ? 'exists' : 'null')

        if (tokenData) {
          const tokenObj = JSON.parse(tokenData)

          setToken(tokenObj)

          // Check if user is logged in
          if (tokenObj.userLoggedIn) {
            setIsLoggedIn(true)

            // Map user fields from token
            const userDataObj = {
              userID: tokenObj.userID,
              userEmail: tokenObj.userEmail,
              userMobile: tokenObj.userMobile,
              userFullname: tokenObj.userFullname,
              userFirstName: tokenObj.userFirstName,
              userLastName: tokenObj.userLastName,
              userPrefix: tokenObj.userPrefix,
              userLatitude: tokenObj.userLatitude,
              userLongitude: tokenObj.userLongitude,
              userProfilePicture: tokenObj.userProfilePicture,
              userLoggedIn: tokenObj.userLoggedIn
            }

            setUserData(userDataObj)
            setUserId(tokenObj.userID || '')
          } else {
            setIsLoggedIn(false)
            setUserData('')
            setUserId('')
          }
        } else {
          setToken(null)
          setIsLoggedIn(false)
          setUserData('')
          setUserId('')
        }
      } catch (error) {
        console.error('Error loading user data:', error)
        setIsLoggedIn(false)
        setUserData('')
        setUserId('')
      } finally {
        setInitializing(false)
      }
    }

    // Load initial data
    loadUserData()

    // Listen for token updates
    const handleTokenUpdate = async () => {
      console.log('ProfileController: Token updated, refreshing user data...')
      await loadUserData()
    }

    window.addEventListener('tokenUpdated', handleTokenUpdate)

    // Cleanup event listener
    return () => {
      window.removeEventListener('tokenUpdated', handleTokenUpdate)
    }
  }, [])

  // Fetch address types from API
  const fetchAddressTypes = useCallback(async () => {
    try {
      const response = await axios.post('/api/address/address-type', {
        userId: userId || 'dummy', // The API seems to require userId but fetches all types
        addressType: 'all'
      })

      console.log('Address types fetched successfully:', response.data)

      if (response.data && response.data.data) {
        setAddressTypes(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching address types:', error)

      // Fallback to default address types
      setAddressTypes([
        { id: 1, type: 'Home' },
        { id: 2, type: 'Work' },
        { id: 3, type: 'Other' }
      ])
    }
  }, [userId])

  // Fetch addresses function that can be reused
  const fetchAddresses = useCallback(async () => {
    if (!userId || !isLoggedIn) return

    try {
      setLoading(true)

      // Fetch all user addresses for profile management
      const allAddressesResponse = await axios.get(`/api/address/get-user-addresses?userId=${userId}`)

      console.log('All addresses API response:', allAddressesResponse.data)

      if (
        allAddressesResponse.data &&
        allAddressesResponse.data.status === 200 &&
        Array.isArray(allAddressesResponse.data.data)
      ) {
        setAllAddresses(allAddressesResponse.data.data)

        // Set primary address (first address or home address)
        if (allAddressesResponse.data.data.length > 0) {
          const addresses = allAddressesResponse.data.data
          let primaryAddress = addresses[0] // Default to first address

          // Try to find home address (type 1) or use first available
          const homeAddress = addresses.find(addr => addr.type === 1 || addr.type === '1')

          if (homeAddress) {
            primaryAddress = homeAddress
          }

          console.log('Using primary address:', primaryAddress)
          setAddress(primaryAddress)
        } else {
          console.log('No addresses found for user')
          setAddress({})
        }
      } else {
        console.log('Failed to fetch addresses or no data')
        setAllAddresses([])
        setAddress({})
      }
    } catch (error) {
      console.error('Failed to fetch addresses:', error)

      // Fallback to empty arrays/objects
      setAllAddresses([])
      setAddress({})
    } finally {
      setLoading(false)
    }
  }, [userId, isLoggedIn])

  // Guest User Component
  const GuestUserProfile = () => (
    <Container maxWidth='md' sx={{ py: 4 }}>
      <Box className='text-center'>
        <Card className='shadow-lg' sx={{ maxWidth: 600, margin: '0 auto' }}>
          <CardContent sx={{ py: 6 }}>
            <Box className='mb-6'>
              <i className='ri-user-3-line text-6xl text-gray-400 mb-4' style={{ display: 'block' }} />
              <Typography variant='h4' fontWeight={600} className='mb-2 text-gray-700'>
                Welcome, Guest!
              </Typography>
              <Typography variant='body1' color='text.secondary' className='mb-6'>
                Sign in to access your profile, view your orders, and manage your addresses.
              </Typography>
            </Box>

            <Box className='space-y-4'>
              <Link href='/login' style={{ textDecoration: 'none' }}>
                <Button
                  variant='contained'
                  size='large'
                  fullWidth
                  className='bg-gradient-to-r from-deligo-600 to-deligo-800 text-white font-semibold py-3'
                  sx={{
                    textTransform: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    '&:hover': {
                      boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
                      transform: 'translateY(-2px)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  <i className='ri-login-circle-line mr-2' />
                  Sign In to Your Account
                </Button>
              </Link>

              <Typography variant='body2' color='text.secondary' className='my-4'>
                Don&apos;t have an account?
              </Typography>

              <Link href='/register' style={{ textDecoration: 'none' }}>
                <Button
                  variant='outlined'
                  size='large'
                  fullWidth
                  sx={{
                    textTransform: 'none',
                    borderRadius: '12px',
                    borderWidth: '2px',
                    borderColor: 'deligo.600',
                    color: 'deligo.600',
                    fontWeight: 600,
                    py: 1.5,
                    '&:hover': {
                      borderWidth: '2px',
                      backgroundColor: 'deligo.50',
                      transform: 'translateY(-1px)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  <i className='ri-user-add-line mr-2' />
                  Create New Account
                </Button>
              </Link>
            </Box>

            <Box className='mt-8 pt-6 border-t border-gray-200'>
              <Typography variant='h6' fontWeight={600} className='mb-4 text-gray-700'>
                Features you&apos;ll get with an account:
              </Typography>
              <Box className='grid grid-cols-1 md:grid-cols-2 gap-4 text-left'>
                <Box className='flex items-center space-x-3'>
                  <i className='ri-shopping-bag-line text-deligo-600 text-xl' />
                  <Typography variant='body2' color='text.secondary'>
                    Track your orders
                  </Typography>
                </Box>
                <Box className='flex items-center space-x-3'>
                  <i className='ri-map-pin-line text-deligo-600 text-xl' />
                  <Typography variant='body2' color='text.secondary'>
                    Manage addresses
                  </Typography>
                </Box>
                <Box className='flex items-center space-x-3'>
                  <i className='ri-heart-line text-deligo-600 text-xl' />
                  <Typography variant='body2' color='text.secondary'>
                    Save favorites
                  </Typography>
                </Box>
                <Box className='flex items-center space-x-3'>
                  <i className='ri-notification-line text-deligo-600 text-xl' />
                  <Typography variant='body2' color='text.secondary'>
                    Get notifications
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Container>
  )

  // Update addresses when userId changes
  useEffect(() => {
    if (!userId) return
    fetchAddresses()
  }, [userId, fetchAddresses])

  // Fetch address types when component mounts
  useEffect(() => {
    fetchAddressTypes()
  }, [userId, fetchAddressTypes])

  // Show loader while initializing or loading
  if (initializing || loading) {
    return <Loader />
  }

  // Show guest profile if user is not logged in
  if (!isLoggedIn) {
    return <GuestUserProfile />
  }

  return (
    <>
      {/* Pass userData, homeAddress, allAddresses, addressTypes, and refresh function to ProfileView */}
      <ProfileView
        userData={userData}
        homeAddress={address}
        allAddresses={allAddresses}
        addressTypes={addressTypes}
        onRefreshAddresses={fetchAddresses}
      />
    </>
  )
}

export default ProfileController
