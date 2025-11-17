'use client'

import React, { useEffect } from 'react'

import { Box, Container, Typography, Button } from '@mui/material'

import VendorRating from '@/components/rating/VendorRating'

export default function TestRatingPage() {
  useEffect(() => {
    // Set up test authentication data
    const testTokenData = {
      userID: 49,
      userEmail: 'test@example.com',
      userMobile: '1234567890',
      userFullname: 'Test User',
      userFirstName: 'Test',
      userLastName: 'User',
      userPrefix: 'Mr',
      userLatitude: '40.7128',
      userLongitude: '-74.0060',
      userProfilePicture: '',
      userAddress: 'Test Address',
      userLoggedIn: true,
      userGoogleAPI: 'AIzaSyCZ1jixNYbSRM21Uq82a6KXNO_FSpLUwaQ',
      userPostalCode: '10001'
    }

    localStorage.setItem('tokenData', JSON.stringify(testTokenData))
    console.log('Test authentication data set up')
  }, [])

  const clearTestData = () => {
    localStorage.removeItem('tokenData')
    console.log('Test data cleared')
    window.location.reload()
  }

  return (
    <Container maxWidth='md' sx={{ py: 4 }}>
      <Typography variant='h4' gutterBottom>
        VendorRating Component Test
      </Typography>

      <Box sx={{ mb: 4 }}>
        <Button variant='outlined' onClick={clearTestData} sx={{ mr: 2 }}>
          Clear Test Data
        </Button>
        <Typography variant='body2' color='text.secondary'>
          Test User ID: 49 | Vendor ID: 123
        </Typography>
      </Box>

      <Box sx={{ mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          Compact Mode (used in order views):
        </Typography>
        <VendorRating
          vendorId='123'
          userId={49}
          vendorName='Test Vendor Store'
          compact={true}
          allowRating={true}
          showIndividualRatings={true}
          maxRatingsToShow={5}
        />
      </Box>

      <Box sx={{ mb: 4 }}>
        <Typography variant='h6' gutterBottom>
          Full Mode:
        </Typography>
        <VendorRating
          vendorId='123'
          userId={49}
          vendorName='Test Vendor Store'
          compact={false}
          allowRating={true}
          showIndividualRatings={true}
          maxRatingsToShow={5}
        />
      </Box>
    </Container>
  )
}
