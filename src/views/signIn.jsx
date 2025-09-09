'use client'

import React, { useState, useEffect } from 'react'

import { Button, Typography, Box, useMediaQuery, Container } from '@mui/material'
import { useTheme } from '@mui/material/styles'

import Logo from '@/components/layout/shared/LogoWhite'
import AddressSelectionButton from '@/components/address/AddressSelectionButton'
import DialogModal from '@/components/dialog/dialog'
import LoginForm from '@/views/LoginForm'

const PromoPage = () => {
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [hasLocationData, setHasLocationData] = useState(false)
  const theme = useTheme()

  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'))

  // Check for existing location data on component mount
  useEffect(() => {
    const checkExistingLocation = () => {
      try {
        // Check tokenData first (for logged in users)
        const tokenData = localStorage.getItem('tokenData')

        if (tokenData) {
          const parsed = JSON.parse(tokenData)

          if (parsed.userLatitude && parsed.userLongitude) {
            setHasLocationData(true)
            setSelectedLocation({
              userLatitude: parsed.userLatitude,
              userLongitude: parsed.userLongitude,
              userAddress: parsed.userAddress
            })

            return
          }
        }

        // Check guest location data
        const guestLocationData = localStorage.getItem('guestLocationData')

        if (guestLocationData) {
          const guestData = JSON.parse(guestLocationData)

          if (guestData.userLatitude && guestData.userLongitude) {
            setHasLocationData(true)
            setSelectedLocation(guestData)
          }
        }
      } catch (error) {
        console.error('Error checking existing location:', error)
      }
    }

    checkExistingLocation()
  }, [])

  // Handle address selection from AddressSelectionButton
  const handleAddressSelect = locationData => {
    console.log('📍 Location selected on sign-in page:', locationData)

    setSelectedLocation(locationData)
    setHasLocationData(true)

    // Show success message or perform additional actions
    console.log('✅ Address saved to localStorage:', {
      latitude: locationData.userLatitude,
      longitude: locationData.userLongitude,
      address: locationData.userAddress,
      loggedIn: locationData.userLoggedIn
    })
  }

  // Responsive logo size
  const getLogoHeight = () => {
    if (isMobile) return 50
    if (isTablet) return 70

    return 80
  }

  const bgImage = isMobile ? "url('/asset/deligo_bg-m.jpg')" : "url('/asset/deligo_bg.jpg')"

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        backgroundImage: bgImage,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        py: { xs: 4, sm: 0 }
      }}
    >
      {/* Content Area */}
      <Container
        maxWidth='md'
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
          px: { xs: 2, sm: 3 } // Responsive horizontal padding
        }}
      >
        {/* Logo */}
        <Box sx={{ mb: { xs: 3, sm: 4 } }}>
          <Logo logoHeight={getLogoHeight()} />
        </Box>

        {/* Heading */}
        <Typography
          variant='h2'
          component='h1'
          sx={{
            fontWeight: 'bold',
            lineHeight: { xs: 1.2, sm: 1.3 },
            color: 'white',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
            fontSize: {
              xs: '2rem', // Mobile
              sm: '2.5rem', // Small tablet
              md: '3rem' // Desktop
            },
            mb: { xs: 2, sm: 3 }
          }}
        >
          <span className='animate-typing overflow-hidden whitespace-nowrap border-r-4 border-r-white pr-5 inline-block'>
            Welcome to Deligo
          </span>
          <Box
            component='span'
            sx={{
              display: 'block',
              mt: { xs: 1, sm: 1.5 }
            }}
          >
            Your first order is on us
          </Box>
        </Typography>

        {/* Address Selection */}
        <Box
          sx={{
            width: '100%',
            maxWidth: { xs: '100%', sm: '400px', md: '500px' },
            mb: 3
          }}
          className='flex justify-center'
        >
          <AddressSelectionButton
            onAddressSelect={handleAddressSelect}
            placeholder={hasLocationData ? selectedLocation?.userAddress : 'Enter delivery address'}
            fullWidth
          />
        </Box>

        {/* Login Button */}
        {/* <DialogModal
          triggerLabel='Log In for saved address / Sign Up'
          modalTitle=''
          saveButtonText=' '
          iconClassName=''
          tooltipLabel='Log In'
          buttonVariant='contained'
          btnClasses=''
          sx={{
            backgroundColor: 'grey.900',
            '&:hover': { backgroundColor: 'primary.main' },
            borderRadius: '50px',
            px: { xs: 4, sm: 5 },
            py: { xs: 1.5, sm: 1.75 },
            fontSize: { xs: '0.9rem', sm: '1rem' },
            fontWeight: 'bold',
            boxShadow: 3
          }}
        >
          <LoginForm />
        </DialogModal> */}
      </Container>
    </Box>
  )
}

export default PromoPage
