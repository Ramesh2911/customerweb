'use client'

import React, { useState } from 'react'

import { Box, Typography, Paper } from '@mui/material'

import AddressSelectionButton from '@/components/address/AddressSelectionButton'

/**
 * Example usage of AddressSelectionButton
 * Replace your existing address input box with this component
 */
const AddressSelectionExample = () => {
  const [selectedLocationData, setSelectedLocationData] = useState(null)

  const handleAddressSelect = locationData => {
    console.log('Address selected:', locationData)
    setSelectedLocationData(locationData)
  }

  return (
    <Box sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Typography variant='h4' gutterBottom>
        Address Selection Demo
      </Typography>

      <Typography variant='body1' sx={{ mb: 3 }}>
        Click the address button below to open the address fetcher and select a delivery location.
      </Typography>

      {/* Replace your existing Box with this component */}
      <AddressSelectionButton onAddressSelect={handleAddressSelect} placeholder='Enter delivery address' />

      {/* Display selected location data */}
      {selectedLocationData && (
        <Paper sx={{ p: 3, mt: 3, bgcolor: 'success.light' }}>
          <Typography variant='h6' gutterBottom color='success.contrastText'>
            ✅ Location Data Stored in localStorage
          </Typography>

          <Typography variant='body2' color='success.contrastText'>
            <strong>Address:</strong> {selectedLocationData.userAddress}
          </Typography>

          <Typography variant='body2' color='success.contrastText'>
            <strong>Latitude:</strong> {selectedLocationData.userLatitude}
          </Typography>

          <Typography variant='body2' color='success.contrastText'>
            <strong>Longitude:</strong> {selectedLocationData.userLongitude}
          </Typography>

          <Typography variant='body2' color='success.contrastText'>
            <strong>User Logged In:</strong> {selectedLocationData.userLoggedIn ? 'Yes' : 'No'}
          </Typography>
        </Paper>
      )}

      {/* Instructions */}
      <Paper sx={{ p: 3, mt: 3, bgcolor: 'info.light' }}>
        <Typography variant='h6' gutterBottom color='info.contrastText'>
          📋 How to Use
        </Typography>

        <Typography variant='body2' color='info.contrastText'>
          <strong>1. Replace your existing address input</strong> with this component:
          <br />
          <code>{`<AddressSelectionButton onAddressSelect={handleAddressSelect} />`}</code>
        </Typography>

        <Typography variant='body2' color='info.contrastText' sx={{ mt: 2 }}>
          <strong>2. Data Storage:</strong>
          <br />• If user is logged in → Updates <code>tokenData</code> in localStorage
          <br />• If user is guest → Stores in <code>guestLocationData</code> in localStorage
        </Typography>

        <Typography variant='body2' color='info.contrastText' sx={{ mt: 2 }}>
          <strong>3. Data Format:</strong>
          <br />• <code>userLatitude</code>: Latitude coordinate
          <br />• <code>userLongitude</code>: Longitude coordinate
          <br />• <code>userAddress</code>: Formatted address string
          <br />• <code>userLoggedIn</code>: Boolean login status
        </Typography>
      </Paper>
    </Box>
  )
}

export default AddressSelectionExample
