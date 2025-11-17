'use client'

import React from 'react'

import { Box, Typography, Divider } from '@mui/material'

import ProfileManager from '@/components/profile/ProfileManager'
import AddressManager from '@/components/address/AddressManagerUser'

const ProfileView = ({ userData, homeAddress, allAddresses = [], addressTypes = [], onRefreshAddresses }) => {
  const handleProfileUpdate = updatedData => {
    console.log('Profile updated:', updatedData)

    // Handle profile update callback if needed
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography variant='h4' fontWeight='bold' className='text-gray-800 dark:text-white font-semibold' sx={{ mb: 3 }}>
        My Profile
      </Typography>

      <Divider sx={{ my: 4 }} />

      {/* Profile Information Section */}
      <ProfileManager userData={userData} onProfileUpdate={handleProfileUpdate} />

      <Divider sx={{ my: 4 }} />

      {/* Address Management Section */}
      <AddressManager
        userData={userData}
        allAddresses={allAddresses}
        addressTypes={addressTypes}
        onRefreshAddresses={onRefreshAddresses}
        showTitle={true}
        allowAdd={true}
        allowEdit={true}
        allowDelete={true}
        allowToggle={true}
      />
    </Box>
  )
}

export default ProfileView
