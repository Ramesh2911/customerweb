'use client'

import React, { useState, useEffect } from 'react'

import { useRouter } from 'next/navigation'

import {
  Box,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography
} from '@mui/material'

import AddressManager from '@/components/address/AddressFetcherGuest'

/**
 * Address Selection Button Component
 * Displays current address and opens AddressFetcher dialog when clicked
 */
const AddressSelectionButton = ({
  onAddressSelect = () => {},
  className = '',
  placeholder = 'Enter delivery address'
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentAddress, setCurrentAddress] = useState('')
  const [addressData, setAddressData] = useState(null)

  // Router for navigation
  const router = useRouter()

  // Check for existing address data in localStorage on component mount
  useEffect(() => {
    const checkExistingAddress = () => {
      try {
        // Check if user is logged in
        const tokenData = localStorage.getItem('tokenData')

        if (tokenData) {
          const parsed = JSON.parse(tokenData)

          if (parsed.userAddress) {
            setCurrentAddress(parsed.userAddress)
            setAddressData({
              latitude: parsed.userLatitude,
              longitude: parsed.userLongitude,
              address: parsed.userAddress
            })

            return
          }
        }

        // Check for guest user address data
        const guestLocationData = localStorage.getItem('guestLocationData')

        if (guestLocationData) {
          const guestData = JSON.parse(guestLocationData)

          if (guestData.userAddress) {
            setCurrentAddress(guestData.userAddress)
            setAddressData(guestData)
          }
        }
      } catch (error) {
        console.error('Error checking existing address:', error)
      }
    }

    checkExistingAddress()
  }, [])

  // Handle opening the address fetcher dialog
  const handleOpenDialog = () => {
    setIsDialogOpen(true)
  }

  // Handle closing the dialog
  const handleCloseDialog = () => {
    setIsDialogOpen(false)
  }

  // Handle address selection from AddressManager
  const handleAddressSelection = (selectedAddressId, allAddresses) => {
    if (!selectedAddressId || !allAddresses) return

    // Find the selected address
    const selectedAddress = allAddresses.find(addr => addr.id?.toString() === selectedAddressId)

    if (selectedAddress) {
      const locationData = {
        userLatitude: selectedAddress.lat || selectedAddress.latitude || selectedAddress.user_latitude,
        userLongitude: selectedAddress.lng || selectedAddress.longitude || selectedAddress.user_longitude,
        userAddress:
          selectedAddress.formattedAddress ||
          [
            selectedAddress.house,
            selectedAddress.street,
            selectedAddress.city,
            selectedAddress.district,
            selectedAddress.country_label || selectedAddress.country_code,
            selectedAddress.postal_code
          ]
            .filter(Boolean)
            .join(', '),
        userPostalCode: selectedAddress.postal_code || selectedAddress.postalCode || selectedAddress.pincode || '',
        userLoggedIn: false
      }

      // Update local state
      setCurrentAddress(locationData.userAddress)
      setAddressData(locationData)

      // Store in localStorage for guest users
      try {
        const tokenData = localStorage.getItem('tokenData')

        if (tokenData) {
          // User is logged in - update tokenData
          const parsed = JSON.parse(tokenData)

          const updatedTokenData = {
            ...parsed,
            userLatitude: locationData.userLatitude,
            userLongitude: locationData.userLongitude,
            userAddress: locationData.userAddress,
            userPostalCode: locationData.userPostalCode || ''
          }

          localStorage.setItem('tokenData', JSON.stringify(updatedTokenData))
        } else {
          // Guest user - store in separate key (include postal code)
          const guestData = {
            ...locationData,
            userPostalCode: locationData.userPostalCode || ''
          }

          localStorage.setItem('guestLocationData', JSON.stringify(guestData))
        }

        console.log('Address data saved to localStorage:', locationData)
      } catch (error) {
        console.error('Error saving address data:', error)
      }

      // Notify parent component
      onAddressSelect(locationData)

      // Close dialog
      handleCloseDialog()

      // Navigate to home page after successful address selection
      setTimeout(() => {
        router.push('/')
      }, 500) // Small delay to allow dialog to close
    }
  }

  // Handle location data from FetchLocationForm (when adding new address)
  const handleLocationChange = locationData => {
    if (locationData.latitude && locationData.longitude) {
      // Normalize possible postal code fields (supports different sources)
      const postal =
        locationData.postal_code || locationData.postalCode || locationData.pincode || locationData.userPostalCode || ''

      const userData = {
        userLatitude: locationData.latitude,
        userLongitude: locationData.longitude,
        userAddress: locationData.address || locationData.formatted_address || 'Custom Location',
        userLoggedIn: false,
        userPostalCode: postal
      }

      // Update local state only - don't save to localStorage until user clicks save
      setCurrentAddress(userData.userAddress)
      setAddressData(userData)

      // Don't save to localStorage here - only save when user explicitly saves
      console.log('Location data updated (not saved yet):', userData)
    }
  }

  return (
    <>
      {/* Address Selection Button */}
      <Box
        className={`flex items-center bg-white rounded-full shadow-lg mt-6 mb-4 w-full max-w-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow ${className}`}
        onClick={handleOpenDialog}
      >
        <IconButton
          variant='contained'
          className='mx-2 first-letter:border-none bg-[#dc3173] hover:bg-pink-700 text-lg rounded-full shadow-md'
        >
          <i className='ri-map-pin-line text-white text-lg p-4'></i>
        </IconButton>

        <TextField
          placeholder={currentAddress || placeholder}
          variant='outlined'
          size='small'
          fullWidth
          value={currentAddress}
          InputProps={{
            className: 'px-4 py-2 border-none cursor-pointer',
            style: { border: 'none', cursor: 'pointer' },
            notched: false,
            readOnly: true
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                border: 'none'
              },
              cursor: 'pointer'
            },
            '& input': {
              cursor: 'pointer'
            }
          }}
          className='border-none cursor-pointer'
        />

        <IconButton
          variant='contained'
          className='mr-2 first-letter:border-none bg-gray-800 hover:bg-pink-700 text-lg rounded-full shadow-md'
        >
          <i className='ri-arrow-right-circle-line text-white text-lg p-4'></i>
        </IconButton>
      </Box>

      {/* Address Fetcher Dialog */}
      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        maxWidth='lg'
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: 2,
            minHeight: '60vh'
          },
          maxWidth: 600,
          mx: 'auto',
          my: 4
        }}
      >
        <DialogContent sx={{ p: 3, mt: 2 }}>
          <AddressManager
            userData={null}
            allAddresses={[]} // Will be populated by the component
            addressTypes={[
              { id: 1, type: 'Home' },
              { id: 2, type: 'Work' },
              { id: 3, type: 'Other' }
            ]}
            onRefreshAddresses={() => {}}
            showTitle={false}
            allowAdd={true}
            allowEdit={false}
            allowDelete={false}
            allowToggle={false}
            onAddressSelect={handleAddressSelection}
            onLocationChange={handleLocationChange}
          />
        </DialogContent>

        <DialogActions sx={{ m: 3, p: 3, justifyContent: 'flex-end' }}>
          <Button onClick={handleCloseDialog} variant='outlined'>
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default AddressSelectionButton
