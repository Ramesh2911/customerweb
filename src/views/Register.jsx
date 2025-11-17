'use client'

// React Imports
import { useState, useEffect } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import { useRouter } from 'next/navigation'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import FormControl from '@mui/material/FormControl'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import InputLabel from '@mui/material/InputLabel'

// Component Imports
import axios from 'axios'

import { FormLabel } from '@mui/material'

import Loader from '@components/loader'
import AddressSelectionButton from '@/components/address/AddressRegistrationButton'

import Logo from '@components/layout/shared/Logo'

// Hook Imports
import { useImageVariant } from '@core/hooks/useImageVariant'

const Register = () => {
  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [isConfirmPasswordShown, setIsConfirmPasswordShown] = useState(false)
  const [showThankYou, setShowThankYou] = useState(false)
  const [verified, setVerified] = useState(false)
  const [signInMethod, setSignInMethod] = useState('') // 'mobile' or 'email' or empty for selection

  const [formData, setFormData] = useState({
    role_id: '3',
    prefix: '',
    firstName: '',
    lastName: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    agree: false
  })

  const isEmail = (input = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.trim())
  const [loading, setLoading] = useState(true)
  const [selectedRole, setSelectedRole] = useState('')

  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpStatus, setOtpStatus] = useState('')
  const [emailOtpPreviewUrl, setEmailOtpPreviewUrl] = useState('')
  const [timer, setTimer] = useState(0)
  const [countries, setCountries] = useState([])
  const [selectedCountry, setSelectedCountry] = useState(null)

  // Email OTP states
  const [emailOtp, setEmailOtp] = useState('')
  const [emailOtpSent, setEmailOtpSent] = useState(false)
  const [emailOtpVerified, setEmailOtpVerified] = useState(false)
  const [emailOtpStatus, setEmailOtpStatus] = useState('')
  const [emailTimer, setEmailTimer] = useState(0)
  const [emailTempUserId, setEmailTempUserId] = useState(null) // Store tempUserId for registration OTP

  // Address selection states
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [hasLocationData, setHasLocationData] = useState(false)

  const router = useRouter()

  useEffect(() => {
    const fetchRoleList = async () => {
      try {
        setLoading(true)

        const response = await axios.post('/api/role-list')

        const roles = Array.isArray(response.data)
          ? response.data.map(item => ({
              label: item.name,
              id: item.id
            }))
          : []

        setSelectedRole(roles)
      } catch (error) {
        console.error('Error fetching country list:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchRoleList()
  }, [])

  useEffect(() => {
    if (showThankYou) {
      const timer = setTimeout(() => {
        router.push('/login')
      }, 2000) // 2 sec delay

      return () => clearTimeout(timer)
    }
  }, [showThankYou, router])

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axios.get('/api/country-list')

        const countriesArray = res.data.data

        console.log('🚀 Fetched countries:', res.data.data)
        setCountries(countriesArray)

        const defaultCountry = res.data.find(c => c.shortname === 'PT') // default to India

        setSelectedCountry(defaultCountry)
      } catch (err) {
        console.error('Error fetching countries:', err)
      }
    }

    fetchCountries()
  }, [])

  useEffect(() => {
    let interval

    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prevTimer => prevTimer - 1)
      }, 1000)
    }

    return () => clearInterval(interval)
  }, [timer])

  useEffect(() => {
    let emailInterval

    if (emailTimer > 0) {
      emailInterval = setInterval(() => {
        setEmailTimer(prevTimer => prevTimer - 1)
      }, 1000)
    }

    return () => clearInterval(emailInterval)
  }, [emailTimer])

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

  if (loading) {
    return <Loader />
  }

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)
  const handleClickShowConfirmPassword = () => setIsConfirmPasswordShown(show => !show)

  const validatePassword = password => {
    // At least 8 characters, one uppercase, one lowercase, one number, one special character
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/

    return regex.test(password)
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.role_id) newErrors.role_id = 'Role is required.'
    if (!formData.prefix) newErrors.prefix = 'Prefix is required.'
    if (!formData.firstName) newErrors.firstName = 'First name is required.'
    if (!formData.lastName) newErrors.lastName = 'Last name is required.'

    // Validation based on sign-in method
    if (signInMethod === 'mobile') {
      if (!formData.mobile && !formData.contact) newErrors.contact = 'Mobile is required.'
      if (!formData.email) newErrors.email = 'Email is required.'
    } else if (signInMethod === 'email') {
      if (!formData.email) newErrors.email = 'Email is required.'
      if (!emailOtpVerified) newErrors.email = 'Please verify your email with OTP.'
      if (!formData.mobile) newErrors.mobile = 'Mobile number is required.'
    } else {
      // Fallback for existing logic
      if (!formData.email) newErrors.email = 'Email is required.'
      if (!formData.mobile) newErrors.mobile = 'Mobile number is required.'
    }

    if (!formData.password) newErrors.password = 'Password is required.'
    else if (!validatePassword(formData.password))
      newErrors.password =
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.'
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Confirm password is required.'

    if (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.'
    }

    if (!formData.agree) newErrors.agree = 'You must agree to the terms.'

    return newErrors
  }

  const handleChange = e => {
    const { name, value, type, checked } = e.target

    setFormData(prev => {
      const updated = { ...prev, [name]: type === 'checkbox' ? checked : value }

      // If 'contact' is a phone number, sync it to 'mobile'
      if (name === 'contact' && /^\+?\d{9,15}$/.test(value)) {
        updated.mobile = value
      }

      return updated
    })
  }

  const handleSendEmailOtp = async () => {
    const email = formData.email?.trim() || ''

    if (!email) {
      setEmailOtpStatus('❌ Please enter your email address.')

      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailOtpStatus('❌ Please enter a valid email address.')

      return
    }

    try {
      if (emailTimer > 0) return

      const response = await axios.post('/api/send-email-otp', {
        email: email,
        isRegistration: true
      })

      if (response.data.success) {
        setEmailOtpSent(true)
        setEmailTimer(30)
        setEmailOtpStatus('✅ OTP sent to email successfully.')
        if (response.data.previewUrl) setEmailOtpPreviewUrl(response.data.previewUrl)

        // Store tempUserId for verification
        if (response.data.tempUserId) {
          setEmailTempUserId(response.data.tempUserId)
        }
      } else {
        setEmailOtpStatus(response.data.message || '❌ Failed to send OTP.')
      }
    } catch (err) {
      console.error('Send Email OTP error:', err)
      const message = err.response?.data?.message || '❌ Failed to send OTP.'

      setEmailOtpStatus(message)
    }
  }

  const handleVerifyEmailOtp = async () => {
    const email = formData.email?.trim() || ''

    try {
      const response = await axios.post('/api/verify-otp', {
        email: email,
        otp: emailOtp,
        isRegistration: true,
        tempUserId: emailTempUserId
      })

      console.log('Email OTP Response:', response) // Debug log
      console.log('Response status:', response.status) // Debug log
      console.log('Response data:', response.data) // Debug log

      // Check for 200 status code to open registration form
      if (response.status === 200) {
        console.log('Setting emailOtpVerified to true') // Debug log
        setEmailOtpVerified(true)
        setVerified(true)
        setEmailOtpStatus('✅ Email OTP verified successfully!')
      } else {
        console.log('Verification failed - status check failed') // Debug log
        setEmailOtpStatus(response.data?.message || '❌ Invalid email OTP')
      }
    } catch (err) {
      console.error('Email OTP verification error:', err) // Debug log
      const message = err.response?.data?.message || '❌ OTP verification failed'

      setEmailOtpStatus(message)
    }
  }

  const handleSendOtp = async () => {
    const rawContact = formData.contact?.trim() || ''

    // ✅ Validation: Country code and mobile must not be empty
    if (!selectedCountry?.phonecode && !rawContact) {
      setOtpStatus('❌ Please select a country and enter mobile number.')

      return
    }

    if (!selectedCountry?.phonecode) {
      setOtpStatus('❌ Please select a country.')

      return
    }

    if (!rawContact) {
      setOtpStatus('❌ Please enter your mobile number.')

      return
    }

    const fullMobile = `+${selectedCountry.phonecode}${rawContact}`
    const isPhone = /^\+\d{9,15}$/.test(fullMobile)
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawContact)

    try {
      if (isPhone) {
        if (timer > 0) return

        const response = await axios.post('/api/send-otp-twilio', {
          country_id: selectedCountry.phonecode,
          phone: fullMobile
        })

        if (response.data.success) {
          setOtpSent(true)
          setTimer(30)
          setOtpStatus('✅ OTP sent to mobile successfully.')
        } else {
          setOtpStatus(response.data.message || '❌ Failed to send OTP.')
        }
      } else if (isEmail) {
        const response = await axios.post('/api/send-email-otp', {
          email: rawContact,
          isRegistration: true
        })

        if (response.data.success) {
          setOtpSent(true)
          setOtpStatus('✅ OTP email sent successfully!')
          if (response.data.previewUrl) setEmailOtpPreviewUrl(response.data.previewUrl)

          // Store tempUserId for verification
          if (response.data.tempUserId) {
            setEmailTempUserId(response.data.tempUserId)
          }
        } else {
          setOtpStatus(response.data.message || '❌ Failed to send OTP email.')
        }
      } else {
        setOtpStatus('❌ Enter a valid mobile number')
      }
    } catch (err) {
      console.error('Send OTP error:', err)
      const message = err.response?.data?.message || '❌ Failed to send OTP.'

      setOtpStatus(message)
    }
  }

  const handleContactChange = e => {
    const value = e.target.value

    // Allow only digits (0-9)
    if (/^\d*$/.test(value)) {
      setFormData(prev => ({ ...prev, contact: value }))
    }
  }

  // Handle address selection from AddressSelectionButton
  const handleAddressSelect = locationData => {
    console.log('📍 Location selected on registration page:', locationData)

    setSelectedLocation(locationData)
    setHasLocationData(true)

    // Clear any existing address errors
    setErrors(prev => ({ ...prev, address: null }))

    // Show success message or perform additional actions
    console.log('✅ Address saved to localStorage:', {
      latitude: locationData.userLatitude,
      longitude: locationData.userLongitude,
      address: locationData.userAddress,
      loggedIn: locationData.userLoggedIn
    })
  }

  const handleVerifyOtp = async () => {
    const rawContact = formData.contact?.trim() || ''

    const fullMobile = selectedCountry?.phonecode && rawContact ? `+${selectedCountry.phonecode}${rawContact}` : ''

    const isPhone = /^\+\d{9,15}$/.test(fullMobile)

    try {
      if (isPhone) {
        const response = await axios.post('/api/verify-sms-otp_twilio', {
          phone: fullMobile,
          otp
        })

        if (response.data.success) {
          //setSubmitting(true)
          setOtpVerified(true)
          setVerified(true)

          // setOtpStatus('Mobile OTP verified ✅')
        } else {
          setOtpStatus(response.data.message || 'Invalid mobile OTP ❌')
        }
      } else {
        setOtpStatus('Invalid input — must be valid phone number or email.')
      }
    } catch (err) {
      const message = err.response?.data?.message || 'OTP verification failed'

      setOtpStatus(message)
    }
  }

  // Enhanced address validation function
  const validateAddressData = () => {
    try {
      // First check if we have selected location from AddressSelectionButton
      if (selectedLocation && selectedLocation.userLatitude && selectedLocation.userLongitude) {
        console.log('🏠 Address validation (from selectedLocation):', selectedLocation)

        return {
          isValid: true,
          data: selectedLocation,
          message: null
        }
      }

      // Fallback to tokenData if no selectedLocation
      const tokenData = JSON.parse(localStorage.getItem('tokenData') || '{}')
      const hasValidAddress = tokenData?.userLatitude && tokenData?.userLongitude && tokenData?.userAddressLine

      console.log('🏠 Address validation (from tokenData):', {
        hasTokenData: !!tokenData,
        hasLatitude: !!tokenData?.userLatitude,
        hasLongitude: !!tokenData?.userLongitude,
        hasAddress: !!tokenData?.userAddressLine,
        isValid: hasValidAddress
      })

      return {
        isValid: hasValidAddress,
        data: hasValidAddress ? tokenData : null,
        message: hasValidAddress ? null : 'Please select a valid delivery address before registration.'
      }
    } catch (error) {
      console.error('Error validating address:', error)

      return {
        isValid: false,
        data: null,
        message: 'Please select a valid delivery address before registration.'
      }
    }
  }

  // Enhanced registration with proper address handling
  const handleSubmit = async e => {
    e.preventDefault()

    // Ensure contact is mapped to mobile if mobile is missing
    if (!formData.mobile && formData.contact) {
      setFormData(prev => ({ ...prev, mobile: prev.contact }))
    }

    console.log('FORM SUBMIT TRIGGERED')

    // 1. Validate form data first
    const validationErrors = validate()

    console.log('Form validation errors:', validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)

      return
    }

    // 2. Validate address data before proceeding with registration
    const addressValidation = validateAddressData()

    if (!addressValidation.isValid) {
      setErrors({
        address: addressValidation.message
      })

      return
    }

    setSubmitting(true)
    setErrors({}) // Clear previous errors

    try {
      const payload = {
        role_id: 3,
        prefix: formData.prefix,
        first_name: formData.firstName,
        last_name: formData.lastName,
        country_code: selectedCountry?.phonecode,
        mobile: formData.mobile || formData.contact,
        email: formData.email,
        password: formData.password.trim()
      }

      console.log('🚀 Registration payload:', payload)

      // 3. Prepare address data for atomic operation
      const addressData = {
        type: 1, // Default address type
        you_are_here: 'Home',
        full_name: `${formData.firstName} ${formData.lastName}`,
        mobile: formData.mobile || formData.contact,
        postal_code: addressValidation.data.userPostalCode || addressValidation.data.postal_code || '0', // Default to '0'
        country_code:
          addressValidation.data.userCountryCode ||
          addressValidation.data.country_code ||
          selectedCountry?.phonecode ||
          '',
        lat: addressValidation.data.userLatitude || addressValidation.data.latitude,
        lng: addressValidation.data.userLongitude || addressValidation.data.longitude,
        address_line:
          addressValidation.data.userAddress || addressValidation.data.userAddressLine || addressValidation.data.address
      }

      console.log('🏠 Address payload:', addressData)

      // 4. Register user first
      const registrationResponse = await axios.post('/api/register', payload)

      if (!registrationResponse.data?.success) {
        throw new Error(registrationResponse.data?.message || 'Registration failed')
      }

      const userId = registrationResponse.data.insertId

      console.log('✅ User registered successfully with ID:', userId)

      // 5. Save address with user ID
      const addressPayload = {
        ...addressData,
        user_id: userId
      }

      console.log('🏠 Saving address for user:', addressPayload)

      const addressResponse = await axios.post('/api/address/save-active-address', addressPayload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000
      })

      if (!addressResponse.data?.success) {
        // Address saving failed - we need to handle this gracefully
        console.error('❌ Address saving failed:', addressResponse.data)

        // Show error but still allow user to proceed to login
        // They can add address later from their profile
        setErrors({
          api: 'Registration successful, but address could not be saved. You can add your address after logging in.'
        })

        // Still show success after a delay
        setTimeout(() => {
          setShowThankYou(true)
        }, 3000)

        return
      }

      console.log('✅ Address saved successfully')

      // 6. Both registration and address saving successful
      setShowThankYou(true)
      setErrors({})
    } catch (err) {
      console.error('❌ Registration/Address error:', err)

      let errorMessage = 'Registration failed. Please try again.'

      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message) {
        errorMessage = err.message
      }

      // Check if it's an address-related error
      if (err.config?.url?.includes('save-active-address')) {
        errorMessage =
          'Registration successful, but address could not be saved. Please try logging in and update your address in your profile.'

        // Show success after delay even if address failed
        setTimeout(() => {
          setShowThankYou(true)
        }, 3000)
      }

      setErrors({ api: errorMessage })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='flex flex-col justify-center items-center min-bs-[100dvh] relative p-6 bg-gradient-to-tr from-deligo-500 to-deligo-800 via-deligo-600'>
      <Card className='flex flex-col md:is-[600px] sm:is-[450px] rounded-lg'>
        <CardContent className='p-8'>
          {showThankYou ? (
            <Box textAlign='center' py={6}>
              <Typography variant='h4' color='success.main' gutterBottom className='font-semibold'>
                Thank you for registering!
              </Typography>
              <Typography variant='body1'>Redirecting to login...</Typography>
            </Box>
          ) : !signInMethod ? (
            // Initial Sign-in Method Selection Screen
            <>
              <Link href='/' className='flex justify-center items-start mb-6'>
                <Logo logoHeight='50' />
              </Link>
              <Typography variant='h4' className='text-center font-semibold mb-2'>
                Welcome!
              </Typography>

              {/* Address Selection - Only show if no valid address found */}
              {!hasLocationData ? (
                <>
                  <Typography variant='body1' className='text-center text-gray-600 mb-4'>
                    First choose your delivery address to continue
                  </Typography>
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
                      placeholder='Enter delivery address to continue'
                      fullWidth
                    />
                  </Box>

                  {/* Show address validation error if any */}
                  {errors.address && (
                    <Typography color='error' variant='body2' className='text-center mb-4'>
                      {errors.address}
                    </Typography>
                  )}
                </>
              ) : (
                <>
                  <Typography variant='body1' className='text-center text-gray-600 dark:text-dark-200 mb-8'>
                    Choose your preferred sign-up method
                  </Typography>

                  <div className='flex flex-col gap-4'>
                    <Button
                      variant='contained'
                      size='large'
                      fullWidth
                      onClick={() => setSignInMethod('mobile')}
                      className='py-4 text-lg font-semibold'
                      startIcon={<i className='ri-smartphone-line text-xl' />}
                    >
                      Sign up with Mobile
                    </Button>

                    <Button
                      variant='outlined'
                      size='large'
                      fullWidth
                      onClick={() => setSignInMethod('email')}
                      className='py-4 text-lg font-semibold'
                      startIcon={<i className='ri-mail-line text-xl' />}
                    >
                      Sign up with Email
                    </Button>
                  </div>
                </>
              )}

              <Typography variant='body2' className='text-center mt-6 text-gray-500'>
                Already have an account?{' '}
                <Link href='/login' className='text-primary font-semibold'>
                  Sign in here
                </Link>
              </Typography>
            </>
          ) : (
            // Existing registration form
            <>
              <Link href='/' className='flex justify-center items-start'>
                <Logo logoHeight='50' />
              </Link>
              <div className='flex items-center mb-4'>
                <IconButton onClick={() => setSignInMethod('')} className='mr-2'>
                  <i className='ri-arrow-left-line' />
                </IconButton>
                <Typography variant='h6' className='font-semibold'>
                  {signInMethod === 'mobile' ? 'Sign up with Mobile' : 'Sign up with Email'}
                </Typography>
              </div>
              <div className='flex flex-col gap-5'>
                <form noValidate autoComplete='off' onSubmit={handleSubmit} className='flex flex-col gap-5'>
                  <Grid container spacing={2}>
                    {signInMethod === 'mobile' ? (
                      // Mobile registration flow
                      (formData.role_id = 4 ? (
                        verified ? (
                          <>
                            <Grid item xs={12} md={12}>
                              <Typography variant='h5' className='text-gray-900 font-semibold'>
                                Login Details
                              </Typography>
                              <Divider className='mb-2 mt-3' />
                            </Grid>

                            <Grid item xs={12} md={2}>
                              <FormControl fullWidth error={!!errors.prefix}>
                                <Select
                                  displayEmpty
                                  name='prefix'
                                  value={formData.prefix}
                                  onChange={handleChange}
                                  inputProps={{ 'aria-label': 'Prefix' }}
                                >
                                  <MenuItem value=''>Prefix</MenuItem>
                                  <MenuItem value='Mr.'>Mr.</MenuItem>
                                  <MenuItem value='Miss'>Miss</MenuItem>
                                  <MenuItem value='Mrs.'>Mrs.</MenuItem>
                                </Select>
                                {errors.prefix && (
                                  <Typography color='error' variant='caption'>
                                    {errors.prefix}
                                  </Typography>
                                )}
                              </FormControl>
                            </Grid>

                            <Grid item xs={12} md={5}>
                              <TextField
                                fullWidth
                                label='First Name'
                                name='firstName'
                                value={formData.firstName}
                                onChange={handleChange}
                                error={!!errors.firstName}
                                helperText={errors.firstName}
                              />
                            </Grid>

                            <Grid item xs={12} md={5}>
                              <TextField
                                fullWidth
                                label='Last Name'
                                name='lastName'
                                value={formData.lastName}
                                onChange={handleChange}
                                error={!!errors.lastName}
                                helperText={errors.lastName}
                              />
                            </Grid>

                            <Grid item xs={12} md={6}>
                              <TextField
                                fullWidth
                                label='Mobile'
                                name='mobile'
                                value={formData.contact}
                                onChange={handleChange}
                                error={!!errors.contact}
                                helperText={errors.contact}
                                disabled={otpVerified}
                              />

                              {!otpVerified ? (
                                <Grid item xs={12} md={6} mt={1} display='flex' gap={2} flexWrap='wrap'>
                                  <Button
                                    variant='outlined'
                                    onClick={handleSendOtp}
                                    disabled={!formData.contact || otpSent}
                                  >
                                    Send OTP
                                  </Button>

                                  {otpSent && (
                                    <>
                                      <TextField
                                        label='Enter OTP'
                                        size='small'
                                        value={otp}
                                        onChange={e => setOtp(e.target.value)}
                                      />
                                      <Button variant='contained' onClick={handleVerifyOtp} disabled={!otp}>
                                        Verify OTP
                                      </Button>
                                    </>
                                  )}
                                </Grid>
                              ) : (
                                <Box mt={1}>
                                  <Typography
                                    variant='body2'
                                    color='success'
                                    fontWeight='bold'
                                    className='flex items-center text-slate-800 dark:text-slate-200'
                                  >
                                    <i className='ri-verified-badge-fill bg-green-400 mr-2' /> Mobile Number Verified
                                  </Typography>
                                </Box>
                              )}
                            </Grid>

                            <Grid item xs={12} md={6}>
                              <TextField
                                fullWidth
                                label='Email'
                                name='email'
                                value={formData.email}
                                onChange={handleChange}
                                error={!!errors.email}
                                helperText={errors.email}
                              />
                            </Grid>

                            <Grid item xs={12} md={6}>
                              <TextField
                                fullWidth
                                label='Password'
                                name='password'
                                type={isPasswordShown ? 'text' : 'password'}
                                value={formData.password}
                                onChange={handleChange}
                                error={!!errors.password}
                                helperText={errors.password}
                                InputProps={{
                                  endAdornment: (
                                    <InputAdornment position='end'>
                                      <IconButton
                                        size='small'
                                        edge='end'
                                        onClick={handleClickShowPassword}
                                        onMouseDown={e => e.preventDefault()}
                                      >
                                        <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                                      </IconButton>
                                    </InputAdornment>
                                  )
                                }}
                              />
                            </Grid>

                            <Grid item xs={12} md={6}>
                              <TextField
                                fullWidth
                                label='Confirm Password'
                                name='confirmPassword'
                                type={isConfirmPasswordShown ? 'text' : 'password'}
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                error={!!errors.confirmPassword}
                                helperText={errors.confirmPassword}
                                InputProps={{
                                  endAdornment: (
                                    <InputAdornment position='end'>
                                      <IconButton
                                        size='small'
                                        edge='end'
                                        onClick={handleClickShowConfirmPassword}
                                        onMouseDown={e => e.preventDefault()}
                                      >
                                        <i className={isConfirmPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                                      </IconButton>
                                    </InputAdornment>
                                  )
                                }}
                              />
                            </Grid>

                            <Grid item xs={12}>
                              <FormControlLabel
                                control={<Checkbox name='agree' checked={formData.agree} onChange={handleChange} />}
                                label={
                                  <>
                                    <span>I agree to </span>
                                    <Link className='text-primary' href='/' onClick={e => e.preventDefault()}>
                                      privacy policy & terms
                                    </Link>
                                  </>
                                }
                              />
                              {errors.agree && (
                                <Typography color='error' variant='caption'>
                                  {errors.agree}
                                </Typography>
                              )}
                              {errors.api && (
                                <Typography color='error' variant='caption'>
                                  {errors.api}
                                </Typography>
                              )}
                            </Grid>
                            <Grid item xs={12}>
                              <Button fullWidth variant='contained' type='submit' disabled={submitting}>
                                {submitting ? 'Signing Up...' : 'Sign Up'}
                              </Button>
                            </Grid>
                          </>
                        ) : (
                          <>
                            {/* Country and Mobile Input */}
                            <Grid item xs={12} md={12}>
                              <FormLabel component='h6' className='font-semibold mb-2 text-gray-900'>
                                Verify Your Mobile
                              </FormLabel>

                              <FormControl
                                fullWidth
                                size='small'
                                error={!!errors.country_code}
                                sx={{ width: '29%', marginRight: '10px' }}
                              >
                                <InputLabel id='country-label'>Country</InputLabel>
                                <Select
                                  labelId='country-label'
                                  id='country-select'
                                  value={selectedCountry?.id || ''}
                                  label='Country'
                                  onChange={e => {
                                    const selected = countries.find(c => c.id === parseInt(e.target.value))

                                    setSelectedCountry(selected)
                                  }}
                                >
                                  {Array.isArray(countries) && countries.length > 0 ? (
                                    countries.map(country => (
                                      <MenuItem key={country.id} value={country.id}>
                                        {country.name} (+{country.phonecode})
                                      </MenuItem>
                                    ))
                                  ) : (
                                    <MenuItem disabled>Loading countries...</MenuItem>
                                  )}
                                </Select>
                              </FormControl>
                              <TextField
                                fullWidth
                                size='small'
                                label='Enter mobile number'
                                name='contact'
                                value={formData.contact}
                                onChange={handleContactChange}
                                onBlur={() => {
                                  const error = {}

                                  setErrors(prev => ({ ...prev, contact: error.contact }))
                                }}
                                error={!!errors.contact}
                                helperText={errors.contact}
                                disabled={otpVerified}
                                sx={{ width: '69%' }}
                              />
                            </Grid>

                            {/* OTP Section */}
                            {!otpVerified && (
                              <>
                                {otpSent ? (
                                  <Grid item xs={12} md={6}>
                                    <TextField
                                      label='Enter OTP'
                                      size='small'
                                      fullWidth
                                      value={otp}
                                      onChange={e => setOtp(e.target.value)}
                                    />
                                    <Typography
                                      variant='body2'
                                      color='textSecondary'
                                      className='mt-2 ml-2 font-semibold'
                                    >
                                      OTP has been sent to {formData.contact}
                                    </Typography>
                                  </Grid>
                                ) : (
                                  <Grid item xs={12} md={12}>
                                    <Button variant='outlined' fullWidth onClick={handleSendOtp} disabled={otpSent}>
                                      Send OTP
                                    </Button>
                                    {otpStatus && (
                                      <Typography
                                        variant='body2'
                                        sx={{ mt: 1 }}
                                        color={otpStatus.includes('✅') ? 'success.main' : 'error.main'}
                                      >
                                        {otpStatus}
                                      </Typography>
                                    )}
                                  </Grid>
                                )}

                                {otpSent ? (
                                  <Grid
                                    item
                                    xs={12}
                                    md={6}
                                    display='flex'
                                    alignItems='start'
                                    justifyContent='end'
                                    gap={2}
                                  >
                                    <Button
                                      variant='contained'
                                      onClick={handleVerifyOtp}
                                      disabled={!otp}
                                      color='primary'
                                    >
                                      Verify OTP
                                    </Button>
                                    {timer > 0 ? (
                                      <Typography variant='body2' color='textSecondary' className='font-semibold mt-2'>
                                        Resend OTP in {timer}s
                                      </Typography>
                                    ) : (
                                      <Button variant='outlined' onClick={handleSendOtp}>
                                        Resend OTP
                                      </Button>
                                    )}
                                  </Grid>
                                ) : null}
                                {otpSent && emailOtpPreviewUrl && isEmail(formData.contact) && (
                                  <Grid item xs={12}>
                                    <Box textAlign='right'>
                                      <a
                                        href={emailOtpPreviewUrl}
                                        target='_blank'
                                        rel='noopener noreferrer'
                                        style={{ color: 'blue', fontWeight: 'bold', textDecoration: 'underline' }}
                                      >
                                        🔐 Preview OTP Email
                                      </a>
                                    </Box>
                                  </Grid>
                                )}
                              </>
                            )}
                          </>
                        )
                      ) : (
                        <p></p>
                      ))
                    ) : signInMethod === 'email' ? (
                      // Email registration flow
                      (() => {
                        console.log('Email OTP Verified state:', emailOtpVerified) // Debug log

                        return emailOtpVerified
                      })() ? (
                        <>
                          <Grid item xs={12} md={12}>
                            <Typography variant='h5' className='text-gray-900 font-semibold'>
                              Complete Registration
                            </Typography>
                            <Divider className='mb-2 mt-3' />
                          </Grid>

                          <Grid item xs={12} md={2}>
                            <FormControl fullWidth error={!!errors.prefix}>
                              <Select
                                displayEmpty
                                name='prefix'
                                value={formData.prefix}
                                onChange={handleChange}
                                inputProps={{ 'aria-label': 'Prefix' }}
                              >
                                <MenuItem value=''>Prefix</MenuItem>
                                <MenuItem value='Mr.'>Mr.</MenuItem>
                                <MenuItem value='Miss'>Miss</MenuItem>
                                <MenuItem value='Mrs.'>Mrs.</MenuItem>
                              </Select>
                              {errors.prefix && (
                                <Typography color='error' variant='caption'>
                                  {errors.prefix}
                                </Typography>
                              )}
                            </FormControl>
                          </Grid>

                          <Grid item xs={12} md={5}>
                            <TextField
                              fullWidth
                              label='First Name'
                              name='firstName'
                              value={formData.firstName}
                              onChange={handleChange}
                              error={!!errors.firstName}
                              helperText={errors.firstName}
                            />
                          </Grid>

                          <Grid item xs={12} md={5}>
                            <TextField
                              fullWidth
                              label='Last Name'
                              name='lastName'
                              value={formData.lastName}
                              onChange={handleChange}
                              error={!!errors.lastName}
                              helperText={errors.lastName}
                            />
                          </Grid>

                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label='Email Address'
                              name='email'
                              type='email'
                              value={formData.email}
                              onChange={handleChange}
                              error={!!errors.email}
                              helperText={errors.email}
                              disabled={emailOtpVerified}
                            />

                            {emailOtpVerified && (
                              <Box mt={1}>
                                <Typography
                                  variant='body2'
                                  color='success'
                                  fontWeight='bold'
                                  className='flex items-center text-slate-800'
                                >
                                  <i className='ri-verified-badge-fill bg-green-400 mr-2' /> Email Verified
                                </Typography>
                              </Box>
                            )}
                          </Grid>

                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label='Mobile Number'
                              name='mobile'
                              value={formData.mobile}
                              onChange={handleChange}
                              error={!!errors.mobile}
                              helperText={errors.mobile}
                            />
                          </Grid>

                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label='Password'
                              name='password'
                              type={isPasswordShown ? 'text' : 'password'}
                              value={formData.password}
                              onChange={handleChange}
                              error={!!errors.password}
                              helperText={errors.password}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position='end'>
                                    <IconButton
                                      size='small'
                                      edge='end'
                                      onClick={handleClickShowPassword}
                                      onMouseDown={e => e.preventDefault()}
                                    >
                                      <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                                    </IconButton>
                                  </InputAdornment>
                                )
                              }}
                            />
                          </Grid>

                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label='Confirm Password'
                              name='confirmPassword'
                              type={isConfirmPasswordShown ? 'text' : 'password'}
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              error={!!errors.confirmPassword}
                              helperText={errors.confirmPassword}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position='end'>
                                    <IconButton
                                      size='small'
                                      edge='end'
                                      onClick={handleClickShowConfirmPassword}
                                      onMouseDown={e => e.preventDefault()}
                                    >
                                      <i className={isConfirmPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                                    </IconButton>
                                  </InputAdornment>
                                )
                              }}
                            />
                          </Grid>

                          <Grid item xs={12}>
                            <FormControlLabel
                              control={<Checkbox name='agree' checked={formData.agree} onChange={handleChange} />}
                              label={
                                <>
                                  <span>I agree to </span>
                                  <Link className='text-primary' href='/' onClick={e => e.preventDefault()}>
                                    privacy policy & terms
                                  </Link>
                                </>
                              }
                            />
                            {errors.agree && (
                              <Typography color='error' variant='caption'>
                                {errors.agree}
                              </Typography>
                            )}
                            {errors.api && (
                              <Typography color='error' variant='caption'>
                                {errors.api}
                              </Typography>
                            )}
                          </Grid>

                          <Grid item xs={12}>
                            <Button fullWidth variant='contained' type='submit' disabled={submitting}>
                              {submitting ? 'Signing Up...' : 'Sign Up'}
                            </Button>
                          </Grid>
                        </>
                      ) : (
                        <>
                          {/* Email and OTP verification */}
                          <Grid item xs={12} md={12}>
                            <FormLabel component='h6' className='font-semibold mb-2 text-gray-900'>
                              Verify Your Email
                            </FormLabel>

                            <TextField
                              fullWidth
                              size='small'
                              label='Enter email address'
                              name='email'
                              type='email'
                              value={formData.email}
                              onChange={handleChange}
                              error={!!errors.email}
                              helperText={errors.email}
                              disabled={emailOtpVerified}
                            />
                          </Grid>

                          {/* Email OTP Section */}
                          {!emailOtpVerified && (
                            <>
                              {emailOtpSent ? (
                                <Grid item xs={12} md={6}>
                                  <TextField
                                    label='Enter OTP'
                                    size='small'
                                    fullWidth
                                    value={emailOtp}
                                    onChange={e => setEmailOtp(e.target.value)}
                                  />
                                  <Typography variant='body2' color='textSecondary' className='mt-2 ml-2 font-semibold'>
                                    OTP has been sent to {formData.email}
                                  </Typography>
                                </Grid>
                              ) : (
                                <Grid item xs={12} md={12}>
                                  <Button
                                    variant='outlined'
                                    fullWidth
                                    onClick={handleSendEmailOtp}
                                    disabled={emailOtpSent}
                                  >
                                    Send OTP to Email
                                  </Button>
                                  {emailOtpStatus && (
                                    <Typography
                                      variant='body2'
                                      sx={{ mt: 1 }}
                                      color={emailOtpStatus.includes('✅') ? 'success.main' : 'error.main'}
                                    >
                                      {emailOtpStatus}
                                    </Typography>
                                  )}
                                </Grid>
                              )}

                              {emailOtpSent ? (
                                <Grid
                                  item
                                  xs={12}
                                  md={6}
                                  display='flex'
                                  alignItems='start'
                                  justifyContent='end'
                                  gap={2}
                                >
                                  <Button
                                    variant='contained'
                                    onClick={handleVerifyEmailOtp}
                                    disabled={!emailOtp}
                                    color='primary'
                                  >
                                    Verify OTP
                                  </Button>
                                  {emailTimer > 0 ? (
                                    <Typography variant='body2' color='textSecondary' className='font-semibold mt-2'>
                                      Resend OTP in {emailTimer}s
                                    </Typography>
                                  ) : (
                                    <Button variant='outlined' onClick={handleSendEmailOtp}>
                                      Resend OTP
                                    </Button>
                                  )}
                                </Grid>
                              ) : null}

                              {/* Preview OTP Email */}
                              {emailOtpSent && emailOtpPreviewUrl && (
                                <Grid item xs={12}>
                                  <Box textAlign='right'>
                                    <a
                                      href={emailOtpPreviewUrl}
                                      target='_blank'
                                      rel='noopener noreferrer'
                                      style={{ color: 'blue', fontWeight: 'bold', textDecoration: 'underline' }}
                                    >
                                      🔐 Preview OTP Email
                                    </a>
                                  </Box>
                                </Grid>
                              )}
                            </>
                          )}
                        </>
                      )
                    ) : null}
                  </Grid>
                </form>
              </div>{' '}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default Register
