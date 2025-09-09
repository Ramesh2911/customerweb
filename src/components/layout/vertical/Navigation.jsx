'use client'

// React Imports
import { useRef, useState, useEffect } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { styled, useTheme } from '@mui/material/styles'
import { Box, Typography, Paper } from '@mui/material'

// Component Imports
import VerticalNav, { NavHeader } from '@menu/vertical-menu'
import VerticalMenu from './VerticalMenu'
import Logo from '@components/layout/shared/Logo'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'

// Style Imports
import navigationCustomStyles from '@core/styles/vertical/navigationCustomStyles'

const StyledBoxForShadow = styled('div')(({ theme }) => ({
  top: 60,
  left: -8,
  zIndex: 2,
  opacity: 0,
  position: 'absolute',
  pointerEvents: 'none',
  width: 'calc(100% + 15px)',
  height: theme.mixins.toolbar.minHeight,
  transition: 'opacity .15s ease-in-out',
  background: `linear-gradient(var(--mui-palette-background-default) 5%, rgb(var(--mui-palette-background-defaultChannel) / 0.85) 30%, rgb(var(--mui-palette-background-defaultChannel) / 0.5) 65%, rgb(var(--mui-palette-background-defaultChannel) / 0.3) 75%, transparent)`,
  '&.scrolled': {
    opacity: 1
  }
}))

const Navigation = () => {
  // Hooks
  const theme = useTheme()
  const { isBreakpointReached, toggleVerticalNav } = useVerticalNav()

  // Refs
  const shadowRef = useRef(null)

  // State for user address data
  const [userAddress, setUserAddress] = useState('')
  const [userLocation, setUserLocation] = useState(null)

  // Function to get address from tokenData
  const getAddressFromToken = () => {
    try {
      const tokenData = localStorage.getItem('tokenData')

      if (tokenData) {
        const parsed = JSON.parse(tokenData)

        if (parsed.userAddress) {
          setUserAddress(parsed.userAddress)
          setUserLocation({
            latitude: parsed.userLatitude,
            longitude: parsed.userLongitude
          })
        }
      }
    } catch (error) {
      console.error('Error parsing tokenData:', error)
    }
  }

  // Effect to load address on component mount and listen for updates
  useEffect(() => {
    // Load address on mount
    getAddressFromToken()

    // Listen for tokenUpdated events
    const handleTokenUpdate = () => {
      getAddressFromToken()
    }

    window.addEventListener('tokenUpdated', handleTokenUpdate)

    // Cleanup listener on unmount
    return () => {
      window.removeEventListener('tokenUpdated', handleTokenUpdate)
    }
  }, [])

  const scrollMenu = (container, isPerfectScrollbar) => {
    container = isBreakpointReached || !isPerfectScrollbar ? container.target : container

    if (shadowRef && container.scrollTop > 0) {
      // @ts-ignore
      if (!shadowRef.current.classList.contains('scrolled')) {
        // @ts-ignore
        shadowRef.current.classList.add('scrolled')
      }
    } else {
      // @ts-ignore
      shadowRef.current.classList.remove('scrolled')
    }
  }

  return (
    // eslint-disable-next-line lines-around-comment
    // Sidebar Vertical Menu
    <VerticalNav customStyles={navigationCustomStyles(theme)}>
      {/* Nav Header including Logo & nav toggle icons  */}
      <NavHeader>
        <Link href='/'>
          <Logo />
        </Link>
        {isBreakpointReached && <i className='ri-close-line text-xl' onClick={() => toggleVerticalNav(false)} />}
      </NavHeader>
      <StyledBoxForShadow ref={shadowRef} />
      <VerticalMenu scrollMenu={scrollMenu} />

      {/* Address Display Section */}
      {userAddress && (
        <Box sx={{ ml: 2, mb: 2 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2,
              backgroundColor: theme.palette.mode === 'dark' ? 'grey.800' : 'grey.50',
              borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <i className='ri-map-pin-line' style={{ marginRight: 8, color: theme.palette.primary.main }} />
              <Typography variant='subtitle2' fontWeight={600} color='primary'>
                Delivery Address
              </Typography>
            </Box>
            <Typography
              variant='body2'
              color='textSecondary'
              sx={{
                fontSize: '0.8rem',
                lineHeight: 1.4,
                wordBreak: 'break-word'
              }}
            >
              {userAddress}
            </Typography>
            {/* {userLocation && (
              <Typography
                variant='caption'
                color='textSecondary'
                sx={{
                  fontSize: '0.7rem',
                  mt: 1,
                  display: 'block',
                  opacity: 0.7
                }}
              >
                Lat: {parseFloat(userLocation.latitude).toFixed(4)}, Lng:{' '}
                {parseFloat(userLocation.longitude).toFixed(4)}
              </Typography>
            )} */}
          </Paper>
        </Box>
      )}
    </VerticalNav>
  )
}

export default Navigation
