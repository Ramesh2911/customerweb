'use client'

import React, { useState } from 'react'

import axios from 'axios'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  FormLabel,
  Avatar,
  Snackbar,
  Alert,
  IconButton,
  Divider
} from '@mui/material'

const ProfileManager = ({ userData, onProfileUpdate }) => {
  const [profileData, setProfileData] = useState({
    userFirstName: userData?.userFirstName || '',
    userLastName: userData?.userLastName || '',
    userFullname: userData?.userFullname || '',
    userEmail: userData?.userEmail || '',
    userMobile: userData?.userMobile || '',
    userPrefix: userData?.userPrefix || '',
    userProfilePicture: userData?.userProfilePicture || '',
    userLoggedIn: true
  })

  const [loading, setLoading] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [isEditMode, setIsEditMode] = useState(false)
  const [profileImage, setProfileImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)

  // Helper function to show snackbar messages
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity })
  }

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

  // Refresh token data from server
  const refreshTokenData = async () => {
    try {
      const user = getUserFromToken()

      if (!user || !user.userID) {
        console.error('No user found for token refresh')

        return false
      }

      const response = await axios.post(
        '/api/auth/refresh-token',
        {
          user_id: user.userID
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      )

      if (response.data && response.data.success && response.data.tokenData) {
        localStorage.setItem('tokenData', response.data.tokenData)
        console.log('Token data refreshed successfully')

        return true
      } else {
        console.error('Failed to refresh token:', response.data)

        return false
      }
    } catch (error) {
      console.error('Error refreshing token:', error)

      return false
    }
  }

  // Handle image upload
  const handleImageUpload = async file => {
    if (!file) return null

    const user = getUserFromToken()

    if (!user || !user.userID) {
      showSnackbar('User not authenticated. Please login again.', 'error')

      return null
    }

    try {
      setUploadingImage(true)

      const formData = new FormData()

      formData.append('profile_image', file)
      formData.append('user_id', user.userID)

      const response = await axios.post('/api/upload/profile-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 30000
      })

      if (response.data && response.data.success) {
        showSnackbar('Profile image uploaded successfully!', 'success')

        return response.data.fileName
      } else {
        showSnackbar('Failed to upload image. Please try again.', 'error')

        return null
      }
    } catch (error) {
      console.error('Error uploading image:', error)
      showSnackbar('Error uploading image. Please try again.', 'error')

      return null
    } finally {
      setUploadingImage(false)
    }
  }

  // Handle image selection
  const handleImageSelect = e => {
    const file = e.target.files[0]

    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']

      if (!allowedTypes.includes(file.type)) {
        showSnackbar('Please select a valid image file (JPEG, PNG, GIF)', 'error')

        return
      }

      // Validate file size (max 5MB)
      const maxSize = 5 * 1024 * 1024 // 5MB

      if (file.size > maxSize) {
        showSnackbar('Image size must be less than 5MB', 'error')

        return
      }

      setProfileImage(file)

      // Create preview
      const reader = new FileReader()

      reader.onload = event => {
        setImagePreview(event.target.result)
      }

      reader.readAsDataURL(file)
    }
  }

  // Handle profile update
  const handleUpdateProfile = async () => {
    const user = getUserFromToken()

    if (!user || !user.userID) {
      showSnackbar('User not authenticated. Please login again.', 'error')

      return
    }

    // Basic validation
    if (!profileData.userFirstName || !profileData.userLastName || !profileData.userEmail) {
      showSnackbar('Please fill in all required fields (First Name, Last Name, Email).', 'warning')

      return
    }

    try {
      setLoading(true)

      // Upload image first if a new image is selected
      let uploadedFileName = null

      if (profileImage) {
        uploadedFileName = await handleImageUpload(profileImage)

        if (!uploadedFileName) {
          setLoading(false)

          return // Stop if image upload fails
        }
      }

      const updateData = {
        user_id: user.userID,
        prefix: profileData.userPrefix.trim() || null,
        first_name: profileData.userFirstName.trim(),
        last_name: profileData.userLastName.trim(),
        email: profileData.userEmail.trim(),
        mobile: profileData.userMobile.trim(),
        profile_picture: uploadedFileName || null
      }

      const response = await axios.post('/api/customer/update-details', updateData, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      })

      if (response.data && response.data.success) {
        showSnackbar('Profile updated successfully!', 'success')

        // Refresh token data
        await refreshTokenData()

        // Dispatch token update event
        if (window.location) {
          window.dispatchEvent(new Event('tokenUpdated'))
        }

        // Reset form state
        setIsEditMode(false)
        setProfileImage(null)
        setImagePreview('')

        // Call callback if provided
        if (onProfileUpdate) {
          onProfileUpdate(updateData)
        }
      } else {
        showSnackbar('Failed to update profile. Please try again.', 'error')
      }
    } catch (error) {
      console.error('Error updating profile:', error)

      let errorMessage = 'Error updating profile. Please try again.'

      if (error.response?.data?.error) {
        errorMessage = `Error: ${error.response.data.error}`
      } else if (error.response?.status) {
        errorMessage = `HTTP Error ${error.response.status}: ${error.response.statusText}`
      }

      showSnackbar(errorMessage, 'error')
    } finally {
      setLoading(false)
    }
  }

  // Handle form changes
  const handleChange = e => {
    const { name, value } = e.target

    setProfileData(prev => ({
      ...prev,
      [name]: value
    }))

    // Auto-generate full name when first or last name changes
    if (name === 'userFirstName' || name === 'userLastName') {
      const firstName = name === 'userFirstName' ? value : profileData.userFirstName
      const lastName = name === 'userLastName' ? value : profileData.userLastName

      setProfileData(prev => ({
        ...prev,
        userFullname: `${firstName} ${lastName}`.trim()
      }))
    }
  }

  // Update profileData when userData changes
  React.useEffect(() => {
    if (userData) {
      setProfileData({
        userFirstName: userData.userFirstName || '',
        userLastName: userData.userLastName || '',
        userFullname: userData.userFullname || '',
        userEmail: userData.userEmail || '',
        userMobile: userData.userMobile || '',
        userPrefix: userData.userPrefix || '',
        userProfilePicture: userData.userProfilePicture || '',
        userLoggedIn: true
      })

      // Set profile image if available
      if (userData.userProfilePicture) {
        setImagePreview(`/asset/profile/${userData.userProfilePicture}`)
      }
    }
  }, [userData])

  return (
    <Box>
      {/* Profile Information Section */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button
              variant='outlined'
              onClick={() => setIsEditMode(!isEditMode)}
              sx={{
                borderColor: 'deligo.600',
                color: 'deligo.600',
                '&:hover': { borderColor: 'deligo.700', backgroundColor: 'deligo.50' },
                minWidth: { xs: 'auto', sm: '120px' },
                padding: { xs: '8px', sm: '8px 16px' }
              }}
              startIcon={<i className={`ri-${isEditMode ? 'close' : 'edit'}-line sm:text-2xl xs:text-xl`} />}
            >
              <Box sx={{ display: { xs: 'none', sm: 'inline' } }}>{isEditMode ? 'Cancel' : 'Edit Profile'}</Box>
              <Box sx={{ display: { xs: 'inline', sm: 'none' } }}>{isEditMode ? 'Cancel' : 'Edit'}</Box>
            </Button>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
            <Box sx={{ position: 'relative', mr: 3 }}>
              <Avatar
                src={imagePreview || '/public/images/avatars/1.png'}
                sx={{
                  width: 80,
                  height: 80,
                  backgroundColor: 'deligo.600',
                  fontSize: '2rem',
                  fontWeight: 'bold'
                }}
              >
                {/* {!imagePreview && (profileData.userFirstName?.charAt(0)?.toUpperCase() || 'U')} */}
              </Avatar>
              {isEditMode && (
                <IconButton
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    color: 'white',
                    width: 24,
                    height: 24
                  }}
                  className='bg-deligo-600 hover:bg-deligo-700'
                  onClick={() => document.getElementById('profile-image-upload').click()}
                  disabled={uploadingImage}
                >
                  <i className='ri-camera-line text-lg' />
                </IconButton>
              )}
              <input
                id='profile-image-upload'
                type='file'
                accept='image/*'
                style={{ display: 'none' }}
                onChange={handleImageSelect}
              />
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant='h5' fontWeight='600'>
                {profileData.userFullname || 'User Name'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {profileData.userEmail || 'User Email'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {profileData.userMobile || 'User Mobile'}
              </Typography>
            </Box>
          </Box>

          {isEditMode && (
            <>
              <Divider sx={{ my: 3 }} />

              <Typography variant='h6' sx={{ mb: 3 }}>
                Edit Personal Information
              </Typography>

              {profileImage && (
                <Box sx={{ mb: 3, textAlign: 'center' }}>
                  <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
                    New Profile Image Preview:
                  </Typography>
                  <Avatar
                    src={imagePreview}
                    sx={{
                      width: 100,
                      height: 100,
                      mx: 'auto',
                      border: '2px solid',
                      borderColor: 'deligo.600'
                    }}
                  />
                </Box>
              )}

              <Grid container spacing={3}>
                <Grid item xs={12} sm={2}>
                  <Box className='mb-3'>
                    <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Prefix</FormLabel>
                  </Box>
                  <TextField
                    fullWidth
                    label='Prefix'
                    name='userPrefix'
                    value={profileData.userPrefix}
                    onChange={handleChange}
                    placeholder='Mr./Mrs./Ms.'
                  />
                </Grid>
                <Grid item xs={12} sm={5}>
                  <Box className='mb-3'>
                    <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>First Name</FormLabel>
                  </Box>
                  <TextField
                    fullWidth
                    label='First Name'
                    name='userFirstName'
                    value={profileData.userFirstName}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={5}>
                  <Box className='mb-3'>
                    <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Last Name</FormLabel>
                  </Box>
                  <TextField
                    fullWidth
                    label='Last Name'
                    name='userLastName'
                    value={profileData.userLastName}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <Box className='mb-3'>
                    <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Full Name</FormLabel>
                  </Box>
                  <TextField
                    fullWidth
                    label='Full Name'
                    name='userFullname'
                    value={profileData.userFullname}
                    onChange={handleChange}
                    placeholder='Full name (auto-generated)'
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box className='mb-3'>
                    <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Email</FormLabel>
                  </Box>
                  <TextField
                    fullWidth
                    type='email'
                    label='Email'
                    name='userEmail'
                    value={profileData.userEmail}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box className='mb-3'>
                    <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Mobile</FormLabel>
                  </Box>
                  <TextField
                    fullWidth
                    label='Mobile'
                    name='userMobile'
                    value={profileData.userMobile}
                    onChange={handleChange}
                    placeholder='Mobile number'
                  />
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
                <Button
                  variant='contained'
                  onClick={() => {
                    setIsEditMode(false)
                    setProfileImage(null)
                    setImagePreview(
                      userData?.userProfilePicture
                        ? `/asset/profile/${userData.userProfilePicture}`
                        : '/public/images/avatars/1.png'
                    )
                  }}
                  sx={{
                    '&:hover': { borderColor: 'grey.600' }
                  }}
                  className='border-deligo-400 text-grey-600 hover:border-grey-600'
                >
                  Cancel
                </Button>
                <Button
                  variant='contained'
                  onClick={handleUpdateProfile}
                  disabled={loading || uploadingImage}
                  sx={{
                    px: 4,
                    py: 1
                  }}
                  className='bg-deligo-600 hover:bg-deligo-700'
                >
                  {loading ? 'Updating...' : uploadingImage ? 'Uploading...' : 'Update Profile'}
                </Button>
              </Box>
            </>
          )}

          {!isEditMode && (
            <>
              <Typography variant='h6' sx={{ mb: 3 }}>
                Personal Information
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' color='text.secondary'>
                    Full Name
                  </Typography>
                  <Typography variant='body1' fontWeight='500'>
                    {profileData.userFullname || 'Not specified'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' color='text.secondary'>
                    Email
                  </Typography>
                  <Typography variant='body1' fontWeight='500'>
                    {profileData.userEmail || 'Not specified'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' color='text.secondary'>
                    Mobile
                  </Typography>
                  <Typography variant='body1' fontWeight='500'>
                    {profileData.userMobile || 'Not specified'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  {/* <Typography variant='subtitle2' color='text.secondary'>
                    Prefix
                  </Typography>
                  <Typography variant='body1' fontWeight='500'>
                    {profileData.userPrefix || 'Not specified'}
                  </Typography> */}
                </Grid>
              </Grid>
            </>
          )}
        </CardContent>
      </Card>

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
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ProfileManager
