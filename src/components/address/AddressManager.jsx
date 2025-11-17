'use client'

import React, { useState, useEffect } from 'react'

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
  TextField,
  FormLabel,
  Autocomplete,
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

const AddressManager = ({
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
  selectedAddressId
}) => {
  const [selectedAddress, setSelectedAddress] = useState('1')
  const [loading, setLoading] = useState(false)
  const [showAddAddress, setShowAddAddress] = useState(false)

  // State to manage current user data (from props or token)
  const [currentUserData, setCurrentUserData] = useState(userData || null)

  // State to force re-render of slider when addresses change
  const [sliderKey, setSliderKey] = useState(0)

  // Address type selection state
  const [selectedAddressType, setSelectedAddressType] = useState(null)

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

  const [newAddress, setNewAddress] = useState({
    full_name: '',
    mobile: '',
    postal_code: '',
    country: ' ',
    you_are_here: '',
    latitude: '',
    longitude: ''
  })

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

      console.log('Retrieved token data from localStorage for save address:', tokenData)

      if (!tokenData) {
        console.log('No token data found in localStorage')

        return null
      }

      console.log('Retrieved token data from localStorage:', tokenData)

      const parsedData = JSON.parse(tokenData)

      console.log('Parsed token data:', parsedData)

      // Check if parsedData has the expected userID field
      if (!parsedData.userID) {
        console.error('Token data missing userID field:', parsedData)

        return null
      }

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
        } catch (tokenError) {
          console.warn('Token refresh failed after address toggle:', tokenError)
        }

        // Force refresh addresses and UI
        await forceRefreshAddresses()

        // Reload after everything is updated
        setTimeout(() => {
          window.location.reload()
        }, 500)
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

    setNewAddress(prev => ({
      ...prev,
      country: data.country_id || prev.country,
      postal_code: data.pincode || prev.postal_code,
      house: data.street_number || prev.house,
      street: data.route || data.address || prev.street,
      city: data.locality || prev.city,
      district: data.administrative_area_level_2 || prev.district,
      latitude: data.latitude,
      longitude: data.longitude
    }))
  }

  // Save address to API
  const saveNewAddress = async () => {
    // Get current user data
    const user = getUserFromToken()

    if (!user || !user.userID) {
      showSnackbar('User not authenticated. Please login again.', 'error')

      return
    }

    // Validate required fields
    if (!selectedAddressType) {
      showSnackbar('Please select an address type', 'error')

      return
    }

    if (!newAddress.full_name || !newAddress.mobile) {
      showSnackbar('Please fill in all required fields (Name and Mobile)', 'error')

      return
    }

    if (!locationData.latitude || !locationData.longitude) {
      showSnackbar('Please select a location from the map', 'error')

      return
    }

    if (!locationData.address) {
      showSnackbar('Please provide an address', 'error')

      return
    }

    try {
      setLoading(true)

      // Get address type ID (1 for Home, 2 for Work, 3 for Other)
      const typeId = selectedAddressType.type === 'Home' ? 1 : selectedAddressType.type === 'Work' ? 2 : 3

      // Prepare the request data according to the API route
      const requestData = {
        user_id: user.userID,
        type: typeId,
        you_are_here: newAddress.you_are_here || null,
        full_name: newAddress.full_name,
        mobile: newAddress.mobile,
        postal_code: locationData.pincode || newAddress.postal_code || '0',
        country_code: locationData.country_id || newAddress.country || null,
        lat: parseFloat(locationData.latitude),
        lng: parseFloat(locationData.longitude),
        address_line: locationData.address
      }

      console.log('🔍 Saving new address with data:', requestData)

      const response = await axios.post('/api/address/save-active-address', requestData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      })

      console.log('🔍 Save address response:', response.data)

      if (response.data && response.data.success) {
        showSnackbar('Address saved and activated successfully!', 'success')

        // Reset form
        setNewAddress({
          full_name: currentUserData?.userFullname || '',
          mobile: currentUserData?.userMobile || '',
          postal_code: '',
          country: '',
          you_are_here: ''
        })
        setSelectedAddressType(null)
        setLocationData({
          country_id: '',
          address: '',
          pincode: '',
          latitude: '',
          longitude: ''
        })
        setShowAddAddress(false)

        // Try to refresh token data
        try {
          await refreshTokenData()
        } catch (tokenError) {
          console.warn('Token refresh failed after address save:', tokenError)
        }

        // Force refresh addresses and UI
        await forceRefreshAddresses()

        // Reload page after a short delay to ensure everything is updated
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } else {
        showSnackbar('Failed to save address. Please try again.', 'error')
      }
    } catch (error) {
      console.error('🚨 Error saving address:', error)

      let errorMessage = 'Error saving address. Please try again.'

      if (error.response?.data?.error) {
        errorMessage = `Error: ${error.response.data.error}`
      } else if (error.response?.status === 400) {
        errorMessage = 'Missing required fields. Please check your input.'
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again later.'
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Request timeout. Please check your connection and try again.'
      }

      showSnackbar(errorMessage, 'error')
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

  // Update newAddress when currentUserData changes
  React.useEffect(() => {
    if (currentUserData) {
      setNewAddress(prev => ({
        ...prev,
        full_name: currentUserData.userFullname || '',
        mobile: currentUserData.userMobile || ''
      }))
    }
  }, [currentUserData])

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

    setNewAddress(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Handle address selection with external callback
  const handleAddressSelection = addressId => {
    setSelectedAddress(addressId)

    if (onAddressSelect) {
      onAddressSelect(addressId)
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
      {/* Saved Addresses Section */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            {showTitle && <Typography variant='h6'>Saved Addresses ({savedAddresses.length})</Typography>}
          </Box>

          {savedAddresses.length > 0 ? (
            <Box sx={{ position: 'relative' }}>
              <Slider key={sliderKey} {...addressSliderSettings}>
                {savedAddresses.map(address => (
                  <Box key={address.id} className='md:px-4'>
                    <Paper
                      elevation={selectedAddress === address.id ? 4 : 1}
                      onClick={() => handleAddressSelection(address.id)}
                      sx={{
                        p: 2,
                        cursor: 'pointer',
                        border: selectedAddress === address.id ? '2px solid' : '1px solid',
                        borderColor: selectedAddress === address.id ? 'deligo.600' : 'grey.300',
                        '&:hover': { elevation: 3 }
                      }}
                      className='p-4'
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={address.typeLabel}
                            sx={{
                              backgroundColor: getAddressTypeColor(address.type),
                              color: 'white',
                              fontWeight: 600
                            }}
                          />
                          {address.isActive && <Chip label='Active' color='success' variant='outlined' />}
                          {/* {!address.isActive && <Chip label='Inactive' color='error' variant='outlined' />} */}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {allowToggle && !address.isActive && (
                            <Button
                              variant='text'
                              size='small'
                              onClick={e => {
                                e.stopPropagation()
                                toggleAddressStatus(address.id, address.isActive)
                              }}
                              disabled={loading}
                              sx={{
                                fontSize: '0.75rem',
                                minWidth: 'auto',
                                px: 1,
                                backgroundColor: address.isActive ? '#4caf50' : '#f44336',
                                color: 'white',
                                '&:hover': {
                                  backgroundColor: address.isActive ? '#388e3c' : '#d32f2f'
                                }
                              }}
                              className='rounded-3xl px-3'
                              title={address.isActive ? 'Set as Inactive' : 'Set as Active'}
                            >
                              {address.isActive ? 'Deactivate' : 'Activate'}
                            </Button>
                          )}
                          {!address.isActive && allowDelete && (
                            <IconButton
                              onClick={e => {
                                e.stopPropagation()
                                openDeleteDialog(address.id, address.name)
                              }}
                              disabled={loading}
                              sx={{
                                color: 'error.main',
                                '&:hover': { backgroundColor: 'error.light', color: 'white' },
                                width: 32,
                                height: 32
                              }}
                              title='Delete Address'
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: '16px' }} />
                            </IconButton>
                          )}
                        </Box>
                      </Box>
                      <Typography variant='subtitle2' fontWeight='600' sx={{ mb: 0.5 }}>
                        {address.name}
                      </Typography>
                      <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                        {address.phone}
                      </Typography>
                      <Typography variant='body2' sx={{ fontSize: '0.85rem', lineHeight: 1.4 }}>
                        {address.address}
                      </Typography>
                    </Paper>
                  </Box>
                ))}
              </Slider>
            </Box>
          ) : (
            <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 3 }}>
              No saved addresses found
            </Typography>
          )}
          {allowAdd && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 2 }} className='mt-4'>
              <Button
                variant='outlined'
                onClick={() => setShowAddAddress(!showAddAddress)}
                sx={{
                  borderColor: 'deligo.600',
                  color: 'deligo.600',
                  '&:hover': { borderColor: 'deligo.700', backgroundColor: 'deligo.50' }
                }}
                startIcon={<i className={`ri-${showAddAddress ? 'close' : 'add'}-line`} />}
              >
                {showAddAddress ? 'Cancel' : 'Add New Address'}
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Add New Address Section */}
      {showAddAddress && allowAdd && (
        <Card>
          <CardContent>
            <Typography variant='h4' sx={{ mb: 4 }} className='ml-3 font-semibold'>
              Add New Address
            </Typography>

            <Grid container spacing={3} className='px-5'>
              <Grid item xs={12} sm={6}>
                <Box className='mb-3'>
                  <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Full Name</FormLabel>
                </Box>
                <TextField
                  fullWidth
                  label='Full Name'
                  name='full_name'
                  value={newAddress.full_name}
                  onChange={handleNewAddressChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box className='mb-3'>
                  <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Mobile</FormLabel>
                </Box>
                <TextField
                  fullWidth
                  label='Mobile'
                  name='mobile'
                  value={newAddress.mobile}
                  onChange={handleNewAddressChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box className='mb-3'>
                  <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Address Type</FormLabel>
                </Box>
                <Autocomplete
                  options={addressTypes}
                  getOptionLabel={option => option.type || ''}
                  value={selectedAddressType}
                  onChange={(event, newValue) => setSelectedAddressType(newValue)}
                  renderInput={params => (
                    <TextField {...params} fullWidth label='Address Type' placeholder='Select address type...' />
                  )}
                  renderOption={(props, option) => (
                    <Box component='li' {...props}>
                      <i
                        className={`ri-${option.type === 'Home' ? 'home' : option.type === 'Work' ? 'building' : 'map-pin'}-line`}
                        style={{ marginRight: 8 }}
                      />
                      {option.type}
                    </Box>
                  )}
                  noOptionsText='No address types found'
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box className='mb-3'>
                  <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>You Are Here</FormLabel>
                </Box>
                <TextField
                  fullWidth
                  label='You Are Here'
                  name='you_are_here'
                  value={newAddress.you_are_here}
                  onChange={handleNewAddressChange}
                  placeholder='e.g., Main entrance, Building A, etc.'
                />
              </Grid>
            </Grid>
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
                  onClick={saveNewAddress}
                  disabled={loading || !selectedAddressType}
                  sx={{ backgroundColor: 'deligo.600', '&:hover': { backgroundColor: 'deligo.700' } }}
                >
                  {loading ? 'Adding...' : 'Save Address'}
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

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
        <DialogActions sx={{ p: 3, gap: 1 }}>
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
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default AddressManager
