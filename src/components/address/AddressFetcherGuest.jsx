'use client'

import React, { useState, useEffect } from 'react'

import { useRouter } from 'next/navigation'

import axios from 'axios'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Paper,
  Chip,
  IconButton,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert
} from '@mui/material'
import Slider from 'react-slick'

import FetchLocationForm from '@/components/fetchLocationFormGuest'

// Custom arrow components for address slider
function AddressNextArrow({ className, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      variant='text'
      className={`${className} !absolute !z-10 !right-[-15px] !top-1/2 !transform !-translate-y-1/2 text-deligo-100 hover:text-deligo-800  !rounded-full !w-8 !h-8 bg-deligo-600 p-0`}
    >
      <i className='ri-arrow-right-s-line' />
    </IconButton>
  )
}

function AddressPrevArrow({ className, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      variant='text'
      className={`${className} !absolute !z-10 !left-[-15px] !top-1/2 !transform !-translate-y-1/2  text-deligo-100 hover:text-deligo-800  !rounded-full !w-8 !h-8 mr-2 bg-deligo-600 p-0`}
    >
      <i className='ri-arrow-left-s-line' />
    </IconButton>
  )
}

const AddressFetcher = ({
  userData,
  allAddresses = [],
  addressTypes = [],
  onRefreshAddresses,
  showTitle = true,
  allowAdd = true,
  allowEdit = true,
  allowDelete = true,
  allowToggle = true,
  onAddressSelect,
  selectedAddressId,
  onLocationChange = () => {}
}) => {
  const [selectedAddress, setSelectedAddress] = useState('1')
  const [loading, setLoading] = useState(false)
  const [showAddAddress, setShowAddAddress] = useState(false)

  // Router for navigation
  const router = useRouter()

  // State to manage current user data (from props or token)
  const [currentUserData, setCurrentUserData] = useState(userData || null)

  // State to force re-render of slider when addresses change
  const [sliderKey, setSliderKey] = useState(0)

  // Country list state for FetchLocationForm
  const [countryList, setCountryList] = useState([])

  // Location data from FetchLocationForm
  const [locationData, setLocationData] = useState({
    country_id: '',
    address: '',
    pincode: '',
    latitude: '',
    longitude: ''
  })

  // Snackbar state for notifications
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  // Delete confirmation dialog state
  const [deleteDialog, setDeleteDialog] = useState({ open: false, addressId: null, addressName: '' })

  // Helper function to show snackbar messages
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity })
  }

  // Open delete confirmation dialog
  const openDeleteDialog = (addressId, addressName) => {
    setDeleteDialog({ open: true, addressId, addressName })
  }

  // Close delete confirmation dialog
  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, addressId: null, addressName: '' })
  }

  // Get user data from token
  const getUserFromToken = () => {
    try {
      const tokenData = localStorage.getItem('tokenData')

      if (!tokenData) {
        console.log('No token data found in localStorage')

        return null
      }

      console.log('Retrieved token data from localStorage:', tokenData)

      const parsedData = JSON.parse(tokenData)

      console.log('Parsed token data:', parsedData)

      return parsedData
    } catch (error) {
      console.error('Error parsing token data:', error)

      // Try to clear corrupted token data
      try {
        localStorage.removeItem('tokenData')
        console.log('Cleared corrupted token data from localStorage')
      } catch (clearError) {
        console.error('Error clearing token data:', clearError)
      }

      return null
    }
  }

  // Refresh token data from server
  const refreshTokenData = async () => {
    try {
      const user = getUserFromToken()

      if (!user || !user.userID) {
        console.error('No user found for token refresh')

        return false
      }

      console.log('Attempting to refresh token for user:', user.userID)

      const requestData = {
        user_id: user.userID
      }

      console.log('Sending refresh token request with data:', requestData)

      const response = await axios.post('/api/auth/refresh-token', requestData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      })

      console.log('Refresh token response:', response.data)

      if (response.data && response.data.success && response.data.tokenData) {
        localStorage.setItem('tokenData', response.data.tokenData)
        console.log('Token data refreshed successfully')

        // Update current user data from refreshed token
        const updatedUser = getUserFromToken()

        if (updatedUser) {
          setCurrentUserData(updatedUser)
          console.log('User data updated after token refresh:', updatedUser)
        }

        return true
      } else {
        console.error('Failed to refresh token - invalid response:', response.data)

        return false
      }
    } catch (error) {
      console.error('Error refreshing token:', error)

      if (error.response) {
        console.error('Response data:', error.response.data)
        console.error('Response status:', error.response.status)
        console.error('Response headers:', error.response.headers)
      } else if (error.request) {
        console.error('Request made but no response received:', error.request)
      } else {
        console.error('Error setting up the request:', error.message)
      }

      return false
    }
  }

  // Function to update user data from current token
  const updateUserDataFromToken = () => {
    const tokenUser = getUserFromToken()

    if (tokenUser) {
      setCurrentUserData(tokenUser)
      console.log('User data updated from token:', tokenUser)

      return tokenUser
    }

    return null
  }

  // Function to force refresh addresses and update UI
  const forceRefreshAddresses = async () => {
    try {
      // Update user data from token first
      updateUserDataFromToken()

      // Try to refresh token data, but don't fail if it doesn't work
      try {
        await refreshTokenData()
      } catch (tokenError) {
        console.warn('Token refresh failed, continuing with existing token:', tokenError)
      }

      // Call parent refresh function if available
      if (onRefreshAddresses) {
        await onRefreshAddresses()
      }

      // Small delay to ensure data is updated
      await new Promise(resolve => setTimeout(resolve, 100))

      // Force re-render of slider by updating key
      setSliderKey(prev => prev + 1)

      // Dispatch token update event to notify other components
      if (window.location) {
        window.dispatchEvent(new Event('tokenUpdated'))
      }

      console.log('Addresses and user data refreshed successfully')
    } catch (error) {
      console.error('Error refreshing addresses:', error)
    }
  }

  // Delete address function
  const deleteAddress = async () => {
    const { addressId } = deleteDialog

    if (!addressId) {
      showSnackbar('Invalid address ID', 'error')
      closeDeleteDialog()

      return
    }

    try {
      setLoading(true)

      const response = await axios.post('/api/address/delete-address', {
        address_id: addressId
      })

      if (response.data && response.data.message) {
        showSnackbar('Address deleted successfully!', 'success')

        // Try to refresh token data, but don't fail if it doesn't work
        try {
          await refreshTokenData()
        } catch (tokenError) {
          console.warn('Token refresh failed after address deletion:', tokenError)
        }

        // Force refresh addresses and UI
        await forceRefreshAddresses()
      } else {
        showSnackbar('Failed to delete address', 'error')
      }
    } catch (error) {
      console.error('Error deleting address:', error)

      let errorMessage = 'Error deleting address. Please try again.'

      if (error.response?.data?.error) {
        errorMessage = `Error: ${error.response.data.error}`
      } else if (error.response?.status === 404) {
        errorMessage = 'Address not found'
      }

      showSnackbar(errorMessage, 'error')
    } finally {
      setLoading(false)
      closeDeleteDialog()
    }
  }

  // Toggle address active status
  const toggleAddressStatus = async (addressId, currentStatus) => {
    const user = getUserFromToken()

    if (!user || !user.userID) {
      showSnackbar('User not authenticated. Please login again.', 'error')

      return
    }

    try {
      setLoading(true)

      const response = await axios.post('/api/address/active-address', {
        address_id: addressId,
        user_id: user.userID
      })

      if (response.data && response.data.message) {
        showSnackbar(currentStatus ? 'Address set as inactive' : 'Address set as active', 'success')

        // Try to refresh token data, but don't fail if it doesn't work
        try {
          await refreshTokenData()
          window.location.reload()
        } catch (tokenError) {
          console.warn('Token refresh failed after address toggle:', tokenError)
        }

        // Force refresh addresses and UI
        await forceRefreshAddresses()
      } else {
        showSnackbar('Failed to update address status', 'error')
      }
    } catch (error) {
      console.error('Error updating address status:', error)

      let errorMessage = 'Error updating address status. Please try again.'

      if (error.response?.data?.error) {
        errorMessage = `Error: ${error.response.data.error}`
      } else if (error.response?.status === 404) {
        errorMessage = 'Address not found'
      }

      showSnackbar(errorMessage, 'error')
    } finally {
      setLoading(false)
    }
  }

  // Fetch countries and address types when component mounts
  useEffect(() => {
    const fetchAddressData = async () => {
      try {
        const response = await axios.get('/api/address-list')

        if (response.data && response.data.countries) {
          setCountryList(response.data.countries)
        }
      } catch (error) {
        console.error('Error fetching address data:', error)
      }
    }

    fetchAddressData()
  }, [])

  // Update currentUserData from token when component mounts or token is updated
  useEffect(() => {
    const updateFromToken = () => {
      const tokenUser = getUserFromToken()

      if (tokenUser) {
        setCurrentUserData(tokenUser)
        console.log('Updated user data from token:', tokenUser)
      } else if (userData) {
        // Fallback to props if no token data
        setCurrentUserData(userData)
      }
    }

    // Update on mount
    updateFromToken()

    // Listen for token update events
    const handleTokenUpdate = () => {
      updateFromToken()
    }

    window.addEventListener('tokenUpdated', handleTokenUpdate)

    // Cleanup listener on unmount
    return () => {
      window.removeEventListener('tokenUpdated', handleTokenUpdate)
    }
  }, [userData])

  // Update currentUserData when userData prop changes
  useEffect(() => {
    if (userData) {
      setCurrentUserData(userData)
    }
  }, [userData])

  // Update slider when allAddresses changes
  useEffect(() => {
    // Force re-render of slider when addresses change
    setSliderKey(prev => prev + 1)
    console.log('Addresses updated, refreshing slider:', allAddresses.length)
  }, [allAddresses])

  // Handle location data changes from FetchLocationForm
  const handleLocationChange = data => {
    setLocationData(data)

    // Only notify parent component about location changes, don't save to localStorage here
    onLocationChange(data)
  }

  // Save location data to localStorage for guest users
  const saveLocationToStorage = () => {
    // Require country, address, pincode, and coordinates
    if (!locationData.country_id) {
      showSnackbar('Please select a country.', 'warning')

      return
    }

    if (!locationData.address) {
      showSnackbar('Please ensure the address is properly selected.', 'warning')

      return
    }

    // Normalize postal code field
    const postal =
      locationData.postal_code || locationData.postalCode || locationData.pincode || locationData.userPostalCode || ''

    if (!postal) {
      showSnackbar('Please enter a postcode / postal code.', 'warning')

      return
    }

    if (!locationData.latitude || !locationData.longitude) {
      showSnackbar('Please select a location on the map or use the current location feature.', 'warning')

      return
    }

    const lat = parseFloat(locationData.latitude)
    const lng = parseFloat(locationData.longitude)

    if (isNaN(lat) || isNaN(lng)) {
      showSnackbar('Invalid coordinates. Please select a valid location on the map.', 'error')

      return
    }

    try {
      setLoading(true)

      // Get existing tokenData or create new one for guest user
      let tokenData = {}

      try {
        const existingToken = localStorage.getItem('tokenData')

        if (existingToken) {
          tokenData = JSON.parse(existingToken)
        }
      } catch (error) {
        console.warn('Error parsing existing token data:', error)
      }

      // Update tokenData with location information
      // Normalize postal code from possible fields
      const postal =
        locationData.postal_code || locationData.postalCode || locationData.pincode || locationData.userPostalCode || ''

      const updatedTokenData = {
        ...tokenData,
        userLatitude: lat,
        userLongitude: lng,
        userAddress: locationData.address,
        userPostalCode: postal,
        userLoggedIn: tokenData.userLoggedIn || false
      }

      // Save to localStorage
      localStorage.setItem('tokenData', JSON.stringify(updatedTokenData))

      showSnackbar('Location saved successfully!', 'success')

      // Notify parent component about location changes
      onLocationChange({
        ...locationData,
        latitude: lat,
        longitude: lng,
        userPostalCode: updatedTokenData.userPostalCode || ''
      })

      // Hide the add address form
      setShowAddAddress(false)

      // Reset form fields
      setLocationData({
        country_id: '',
        address: '',
        pincode: '',
        latitude: '',
        longitude: ''
      })

      // Dispatch token update event to notify other components
      if (window.location) {
        window.dispatchEvent(new Event('tokenUpdated'))
      }

      console.log('Location data saved to localStorage:', updatedTokenData)

      // Navigate to home page after successful save
      setTimeout(() => {
        router.push('/')
      }, 1000) // Small delay to show the success message
    } catch (error) {
      console.error('Error saving location data:', error)
      showSnackbar('Error saving location. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Update selected address when addresses are loaded or external selection changes
  React.useEffect(() => {
    if (selectedAddressId) {
      // Use external selection (e.g., from checkout)
      setSelectedAddress(selectedAddressId)
    } else if (allAddresses && allAddresses.length > 0) {
      const homeAddr = allAddresses.find(addr => addr.type === 1 || addr.type === '1')

      if (homeAddr) {
        setSelectedAddress(homeAddr.id?.toString() || '1')
      } else {
        setSelectedAddress(allAddresses[0]?.id?.toString() || '1')
      }
    }
  }, [allAddresses, selectedAddressId])

  // Update newAddress when currentUserData changes - removed as not needed for guest users
  // React.useEffect(() => {
  //   if (currentUserData) {
  //     setNewAddress(prev => ({
  //       ...prev,
  //       full_name: currentUserData.userFullname || '',
  //       mobile: currentUserData.userMobile || ''
  //     }))
  //   }
  // }, [currentUserData])

  // Slider settings for addresses
  const addressSliderSettings = {
    dots: false,
    arrows: true,
    infinite: false,
    speed: 500,
    slidesToShow: 2,
    slidesToScroll: 1,
    nextArrow: <AddressNextArrow />,
    prevArrow: <AddressPrevArrow />,
    responsive: [{ breakpoint: 768, settings: { slidesToShow: 1 } }]
  }

  // Helper function to get address type color
  const getAddressTypeColor = type => {
    switch (parseInt(type)) {
      case 1:
        return '#4CAF50'
      case 2:
        return '#2196F3'
      case 3:
        return '#FF9800'
      default:
        return '#757575'
    }
  }

  // Helper function to get address type label
  const getAddressTypeLabel = (type, customLabel) => {
    if (customLabel && customLabel !== 'Home' && customLabel !== 'Work') {
      return customLabel
    }

    switch (parseInt(type)) {
      case 1:
        return 'Home'
      case 2:
        return 'Work'
      case 3:
        return 'Other'
      default:
        return 'Unknown'
    }
  }

  const handleNewAddressChange = e => {
    const { name, value } = e.target

    // This function is kept for compatibility but not used in guest mode
    console.log('Address field changed:', name, value)
  }

  // Handle address selection with external callback
  const handleAddressSelection = addressId => {
    setSelectedAddress(addressId)

    if (onAddressSelect) {
      onAddressSelect(addressId, savedAddresses)
    }
  }

  // Generate saved addresses
  const savedAddresses =
    allAddresses && allAddresses.length > 0
      ? allAddresses.map(addr => ({
          id: addr.id?.toString() || 'new',
          name: addr.full_name || currentUserData?.userFullname || 'User',
          phone: addr.mobile || currentUserData?.userMobile || '',
          address:
            addr.formattedAddress ||
            [
              addr.house,
              addr.street,
              addr.city,
              addr.district,
              addr.country_label || addr.country_code,
              addr.postal_code
            ]
              .filter(Boolean)
              .join(', '),
          type: addr.type,
          typeLabel: addr.typeLabel || getAddressTypeLabel(addr.type, addr.typeLabel),
          isActive: addr.is_active == 1,
          lat: parseFloat(addr.latitude || addr.lat || addr.user_latitude || 0) || null,
          lng: parseFloat(addr.longitude || addr.lng || addr.user_longitude || 0) || null
        }))
      : []

  return (
    <Box>
      <Typography variant='h4' sx={{ mb: 0, mt: 4 }} className='ml-3 font-semibold text-center'>
        Please Enter Your Location
      </Typography>

      <Grid container spacing={3} className='px-5'>
        <Grid item xs={12}>
          <FetchLocationForm
            countryList={countryList}
            initialLocation={{
              country_id: locationData.country_id,
              address: locationData.address,
              pincode: locationData.pincode,
              latitude: locationData.latitude,
              longitude: locationData.longitude
            }}
            onLocationChange={handleLocationChange}
            disabled={loading}
          />
        </Grid>
        <Grid item xs={12} className='flex justify-end'>
          <Button
            variant='contained'
            onClick={saveLocationToStorage}
            disabled={
              loading || !locationData.latitude || !locationData.longitude

              // !locationData.userPostalCode ||
              // !locationData.address ||
              // !locationData.country_id
            }
            sx={{ backgroundColor: 'deligo.600', '&:hover': { backgroundColor: 'deligo.700' } }}
          >
            {loading ? 'Saving...' : 'Save Location'}
          </Button>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            boxShadow: 'none',
            padding: 0
          }
        }}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{
            width: '100%',
            opacity: 1,
            backgroundColor:
              snackbar.severity === 'success'
                ? '#4caf50'
                : snackbar.severity === 'error'
                  ? '#f44336'
                  : snackbar.severity === 'warning'
                    ? '#ff9800'
                    : '#2196f3',
            color: 'white',
            fontWeight: 600,
            '& .MuiAlert-icon': {
              color: 'white'
            },
            '& .MuiAlert-action': {
              color: 'white'
            }
          }}
          className='p-1'
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={closeDeleteDialog}
        aria-labelledby='delete-dialog-title'
        aria-describedby='delete-dialog-description'
      >
        <DialogTitle id='delete-dialog-title' sx={{ color: 'error.main' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <i className='ri-delete-bin-line' />
            Delete Address
          </Box>
        </DialogTitle>
        <DialogContent>
          <DialogContentText id='delete-dialog-description'>
            Are you sure you want to delete the address for <strong>{deleteDialog.addressName}</strong>?
            <br />
            <br />
          </DialogContentText>
        </DialogContent>
        {/* <DialogActions sx={{ p: 3, gap: 1 }} className='flex justify-end'>
          <Button
            onClick={closeDeleteDialog}
            variant='outlined'
            sx={{
              borderColor: 'grey.400',
              color: 'grey.600',
              '&:hover': { borderColor: 'grey.600' }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={deleteAddress}
            variant='contained'
            color='error'
            disabled={loading}
            sx={{
              '&:hover': { backgroundColor: 'error.dark' }
            }}
          >
            {loading ? 'Deleting...' : 'Delete Address'}
          </Button>
        </DialogActions> */}
      </Dialog>
    </Box>
  )
}

export default AddressFetcher
