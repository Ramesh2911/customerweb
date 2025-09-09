'use client'

import React, { useState, useEffect } from 'react'

import { Box, Typography } from '@mui/material'

import ProfileManager from '@/components/profile/ProfileManager'

/**
 * Example component showing how to use ProfileManager separately
 * This can be used in account settings, profile pages, or any other place where profile management is needed
 */
const ExampleProfileUsage = () => {
  const [userData, setUserData] = useState(null)

  // Get user data from token
  const getUserFromToken = () => {
    try {
      const tokenData = localStorage.getItem('tokenData')

      if (tokenData) {
        return JSON.parse(tokenData)
      }

      return null
    } catch (error) {
      console.error('Error parsing token data:', error)

      return null
    }
  }

  // Load user data on component mount
  useEffect(() => {
    const loadUserData = () => {
      const user = getUserFromToken()

      if (user) {
        const userDataObj = {
          userID: user.userID,
          userEmail: user.userEmail,
          userMobile: user.userMobile,
          userFullname: user.userFullname,
          userFirstName: user.userFirstName,
          userLastName: user.userLastName,
          userPrefix: user.userPrefix,
          userLatitude: user.userLatitude,
          userLongitude: user.userLongitude
        }

        setUserData(userDataObj)
      }
    }

    loadUserData()

    // Listen for token updates
    const handleTokenUpdate = () => {
      console.log('ExampleProfileUsage: Token updated, refreshing user data...')
      loadUserData()
    }

    window.addEventListener('tokenUpdated', handleTokenUpdate)

    return () => {
      window.removeEventListener('tokenUpdated', handleTokenUpdate)
    }
  }, [])

  // Handle profile update callback
  const handleProfileUpdate = updatedData => {
    console.log('Profile updated successfully:', updatedData)

    // You can add additional logic here after profile update
    // For example: show a success message, redirect user, etc.
  }

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Typography variant='h4' fontWeight='bold' sx={{ mb: 3 }}>
        Profile Management Example
      </Typography>

      <Typography variant='body1' sx={{ mb: 3, color: 'text.secondary' }}>
        This is an example of how to use the ProfileManager component separately. It handles all profile-related
        functionality including form validation, API calls, and token refresh.
      </Typography>

      {/* Profile Manager Component */}
      <ProfileManager userData={userData} onProfileUpdate={handleProfileUpdate} />
    </Box>
  )
}

export default ExampleProfileUsage
