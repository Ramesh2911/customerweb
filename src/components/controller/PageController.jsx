'use client'

import { useState, useEffect, useCallback } from 'react'

import Link from 'next/link'

import axios from 'axios'

import { Box, Typography, Button, Card, CardContent, Container } from '@mui/material'

import Loader from '@/components/loader'

const PageController = ({
  children,
  guestView: GuestView,
  loadingComponent: LoadingComponent = Loader,
  requireAuth = false,
  guestRedirectMessage = 'Please sign in to access this page',
  pageName = 'Page'
}) => {
  const [userId, setUserId] = useState('')
  const [userData, setUserData] = useState('')
  const [token, setToken] = useState(null)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)

  // Load user data from localStorage
  const loadUserData = useCallback(() => {
    try {
      const tokenData = localStorage.getItem('tokenData')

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
            userLoggedIn: tokenObj.userLoggedIn,
            userAddress: tokenObj.userAddress
          }

          setUserData(userDataObj)
          setUserId(tokenObj.userID || '')
          console.log(`${pageName}Controller: User logged in:`, userDataObj)
        } else {
          setIsLoggedIn(false)
          setUserData('')
          setUserId('')
          console.log(`${pageName}Controller: User not logged in`)
        }
      } else {
        setToken(null)
        setIsLoggedIn(false)
        setUserData('')
        setUserId('')
        console.log(`${pageName}Controller: No token found`)
      }
    } catch (error) {
      console.error(`${pageName}Controller: Error loading user data:`, error)
      setToken(null)
      setIsLoggedIn(false)
      setUserData('')
      setUserId('')
    } finally {
      setLoading(false)
    }
  }, [pageName])

  // Refresh token data from server
  const refreshTokenData = useCallback(async () => {
    try {
      const user = userData || JSON.parse(localStorage.getItem('tokenData') || '{}')

      if (!user || !user.userID) {
        console.error(`${pageName}Controller: No user found for token refresh`)

        return false
      }

      console.log(`${pageName}Controller: Attempting to refresh token for user:`, user.userID)

      const requestData = {
        user_id: user.userID
      }

      const response = await axios.post('/api/auth/refresh-token', requestData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      })

      console.log(`${pageName}Controller: Refresh token response:`, response.data)

      if (response.data && response.data.success && response.data.tokenData) {
        localStorage.setItem('tokenData', response.data.tokenData)
        console.log(`${pageName}Controller: Token data refreshed successfully`)

        // Update current user data from refreshed token
        loadUserData()

        return true
      } else {
        console.error(`${pageName}Controller: Failed to refresh token - invalid response:`, response.data)

        return false
      }
    } catch (error) {
      console.error(`${pageName}Controller: Error refreshing token:`, error)

      return false
    }
  }, [userData, pageName, loadUserData])

  // Initialize user data
  useEffect(() => {
    loadUserData()

    // Listen for token update events
    const handleTokenUpdate = () => {
      console.log(`${pageName}Controller: Token updated, refreshing user data...`)
      loadUserData()
    }

    window.addEventListener('tokenUpdated', handleTokenUpdate)

    // Cleanup event listener
    return () => {
      window.removeEventListener('tokenUpdated', handleTokenUpdate)
    }
  }, [loadUserData, pageName])

  // Default Guest User Component if none provided
  const DefaultGuestView = () => (
    <Container maxWidth='md' sx={{ py: 4 }}>
      <Box className='text-center'>
        <Card className='shadow-lg' sx={{ maxWidth: 600, margin: '0 auto' }}>
          <CardContent sx={{ py: 6 }}>
            <Box className='mb-6'>
              <i className='ri-lock-line text-6xl text-gray-400 mb-4' style={{ display: 'block' }} />
              <Typography variant='h4' fontWeight={600} className='mb-2 text-gray-700'>
                Access Restricted
              </Typography>
              <Typography variant='body1' color='text.secondary' className='mb-6'>
                {guestRedirectMessage}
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

  // Show loading while checking authentication
  if (loading) {
    return <LoadingComponent />
  }

  // Show guest view if user is not logged in and page requires auth
  if (!isLoggedIn && requireAuth) {
    return GuestView ? <GuestView /> : <DefaultGuestView />
  }

  // Render children with user data as props
  return typeof children === 'function'
    ? children({
        userData,
        userId,
        token,
        isLoggedIn,
        refreshTokenData,
        loadUserData
      })
    : children
}

export default PageController
