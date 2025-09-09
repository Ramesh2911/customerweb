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

import Logo from '@components/layout/shared/Logo'

// Hook Imports
import { useImageVariant } from '@core/hooks/useImageVariant'

const Register = ({ mode }) => {
  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [isConfirmPasswordShown, setIsConfirmPasswordShown] = useState(false)
  const [showThankYou, setShowThankYou] = useState(false)
  const [verified, setVerified] = useState(false)

  const [formData, setFormData] = useState({
    role_id: '',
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

  const router = useRouter()

  // Save and activate address after registration
  const saveAddress = async ({ user, selectedAddressType, newAddress, locationData, setLoading, showSnackbar }) => {
    try {
      setLoading?.(true)

      // Get address info from localStorage token if available
      let tokenData = null

      try {
        tokenData = JSON.parse(localStorage.getItem('tokenData'))
      } catch (e) {
        tokenData = null
      }

      const lat = tokenData?.userLatitude || locationData?.latitude || 0
      const lng = tokenData?.userLongitude || locationData?.longitude || 0
      const postal_code = tokenData?.userPostalCode || newAddress?.postal_code || ''
      const country_code = tokenData?.userCountryCode || locationData?.country_id || newAddress?.country || 'US'
      const address_line = tokenData?.userAddressLine || locationData?.address || 'Address not specified'

      const addressData = {
        user_id: user?.userID,
        type: selectedAddressType?.id || selectedAddressType?.type || 1,
        you_are_here: newAddress?.you_are_here || 'Default',
        full_name: newAddress?.full_name || '', // from register form
        mobile: newAddress?.mobile || '', // from register form
        postal_code,
        country_code,
        lat,
        lng,
        address_line
      }

      const response = await axios.post('/api/address/save-active-address', addressData, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000
      })

      if (response.data.success) {
        router.push('/login')
      } else {
        showSnackbar?.('Failed to save address. Please try again.', 'error')
      }

      return response.data
    } catch (error) {
      console.error('Error saving address:', error)

      let errorMessage = 'Error saving address. Please try again.'

      if (error.response?.data?.error) {
        errorMessage = `Error: ${error.response.data.error}`
      } else if (error.response?.status) {
        errorMessage = `HTTP Error ${error.response.status}: ${error.response.statusText}`
      }

      showSnackbar?.(errorMessage, 'error')
      throw error
    } finally {
      setLoading?.(false)
    }
  }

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

    //if (!formData.mobile) newErrors.mobile = 'Mobile is required.'
    if (!formData.email) newErrors.email = 'Email is required.'
    if (!formData.password) newErrors.password = 'Password is required.'
    else if (!validatePassword(formData.password))
      newErrors.password =
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.'
    if (!formData.confirmPassword) newErrors.confirmPassword = 'Confirm password is required.'

    if (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.'
    }

    /* if (!formData.contact) {
      newErrors.contact = 'Mobile number is required.'
    } else if (!/^\d{9,15}$/.test(formData.contact)) {
      newErrors.contact = 'Enter a valid mobile number (9–15 digits).'
    } */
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
          email: rawContact
        })

        if (response.data.success) {
          setOtpSent(true)
          setOtpStatus('✅ OTP email sent successfully!')
          if (response.data.previewUrl) setEmailOtpPreviewUrl(response.data.previewUrl)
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

  /*  const handleSendOtp = async () => {
    const rawContact = formData.contact?.trim() || ''

    // const isPhone = /^\+\d{9,15}$/.test(input)         // e.g. +919876543210
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawContact)

    // Construct full international number (if possible)
    const fullMobile = selectedCountry?.phonecode && rawContact ? `+${selectedCountry.phonecode}${rawContact}` : ''

    console.log('country id:', selectedCountry.phonecode)
    console.log('mobile id:', rawContact)

    const isPhone = /^\+\d{9,15}$/.test(fullMobile)

    try {
      if (isPhone) {
        if (!formData.contact || !selectedCountry?.phonecode) {
          alert('Please select country and enter mobile number')

          return
        }

        // Only allow if timer is 0
        if (timer > 0) return

        // ✅ Construct full international number
        const fullMobile = `+${selectedCountry.phonecode}${formData.contact}`

        // 🔸 Send Mobile OTP
        const response = await axios.post('/api/send-otp-twilio', {
          country_id: selectedCountry.phonecode, // Assuming your country object has an id
          // mobile: formData.contact,        // Store number without country code in DB
          phone: fullMobile
        })

        console.log('Full Mobile number:', fullMobile)
        console.log('OTP response:', response.data)

        if (response.data.success) {
          setOtpSent(true)
          setTimer(30) // Start 30 second timer
          setOtpStatus('OTP sent to mobile successfully.')
        } else {
          // 🚨 Backend returned success=false but 200 OK
          setOtpStatus(response.data.message || 'Failed to send OTP ❌')
        }
      } else if (isEmail) {
        // 🔸 Generate Email OTP and Send
        const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString()

        const response = await axios.post('/api/send-email-otp', {
          country_id: selectedCountry.phonecode, // Assuming your country object has an id
          mobile: formData.contact, // Store number without country code in DB
          phone: fullMobile // For sending OTP via SMS API
        })

        if (response.data.success) {
          setOtpSent(true)
          setOtpStatus('OTP email sent successfully!')

          // For development mode preview
          if (response.data.previewUrl) {
            console.log('📧 OTP Preview URL UI:', response.data.previewUrl)
            setEmailOtpPreviewUrl(response.data.previewUrl)
          }
        } else {
          setOtpStatus(response.data.message || 'Failed to send OTP email.')
        }
      } else {
        setOtpStatus('Enter a valid mobile number (+countrycode) or a valid email.')
      }
    } catch (err) {
      console.error('Send OTP error:', err)

      //setOtpStatus('Failed to send OTP. Please try again.')
      // 🚨 Capture backend message (like duplicate number) if available
      const message = err.response?.data?.message || 'Failed to send OTP ❌'

      setOtpStatus(message)
    }
  }
 */

  const handleContactChange = e => {
    const value = e.target.value

    // Allow only digits (0-9)
    if (/^\d*$/.test(value)) {
      setFormData(prev => ({ ...prev, contact: value }))
    }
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

  const handleSubmit = async e => {
    e.preventDefault()

    // Ensure contact is mapped to mobile if mobile is missing
    if (!formData.mobile && formData.contact) {
      setFormData(prev => ({ ...prev, mobile: prev.contact }))
    }

    console.log('FORM SUBMIT TRIGGERED') // 🔍 Add this to confirm
    const validationErrors = validate()

    console.log('validate Error', validationErrors) // 🔍 Add this to confirm
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return
    setSubmitting(true)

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

      console.log('payload Info:', payload)
      const res = await axios.post('/api/register', payload)

      if (res.data && res.data.success) {
        // Registration succeeded
        const user = { userID: res.data.insertId }

        const newAddress = {
          full_name: formData.firstName + ' ' + formData.lastName,
          mobile: formData.mobile || formData.contact,
          postal_code: '',
          country: selectedCountry?.phonecode || '',
          you_are_here: '',
          latitude: '',
          longitude: ''
        }

        const locationData = {
          country_id: selectedCountry?.phonecode || '',
          address: '',
          pincode: '',
          latitude: '',
          longitude: ''
        }

        await saveAddress({
          user,
          selectedAddressType: null,
          newAddress,
          locationData,
          setLoading
        })
        setShowThankYou(true)
        setErrors({}) // Clear any previous errors
      } else if (res.data && res.data.message) {
        // Registration failed, show API message
        setErrors({ api: res.data.message })
      } else {
        // Unexpected response
        setErrors({ api: 'Registration failed. Please try again.' })
      }
    } catch (err) {
      console.error('Register error:', err.response?.data)
      const apiMessage = err.response?.data?.message || 'Registration failed. Please try again.'

      setErrors({ api: apiMessage })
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
          ) : (
            <>
              <></>
              <Link href='/' className='flex justify-center items-start'>
                <Logo logoHeight='50' />
              </Link>
              <Typography variant='h6' className='text-center font-semibold my-3'>
                Welcome! Our Journey starts Here!
              </Typography>
              <div className='flex flex-col gap-5'>
                <form noValidate autoComplete='off' onSubmit={handleSubmit} className='flex flex-col gap-5'>
                  {/* <Box mb={1}>
        <FormLabel component='h6' className='font-semibold mb-2 text-gray-900'>
          Select Partner Type
        </FormLabel>
        <FormControl size='small' fullWidth error={!!errors.role_id}>
          <Select
            displayEmpty
            name='role_id'
            value={formData.role_id}
            onChange={handleChange}
            inputProps={{ 'aria-label': 'Role' }}
          >
            <MenuItem value=''>Select Partner Type</MenuItem>
            {selectedRole.map(role => (
              <MenuItem key={role.id} value={role.id}>
                {role.label}
              </MenuItem>
            ))}
          </Select>
          {errors.role_id && (
            <Typography color='error' variant='caption'>
              {errors.role_id}
            </Typography>
          )}
        </FormControl>
      </Box> */}

                  <Grid container spacing={2}>
                    {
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
                                    className='flex items-center text-slate-800'
                                  >
                                    <i className='ri-verified-badge-fill bg-green-400 mr-2' /> Mobile Number Verified
                                  </Typography>
                                </Box>
                              )}

                              {/* {otpStatus && (
                  <Typography variant='caption' color={otpVerified ? 'success.main' : 'error'}>
                    {otpStatus}
                  </Typography>
                )} */}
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
                                label='Register with mobile number'
                                name='contact'
                                value={formData.contact}
                                onChange={handleContactChange}
                                onBlur={() => {
                                  const error = {}

                                  // if (!formData.contact) {
                                  //   error.contact = 'Mobile number is required.'
                                  // } else if (!/^\d{9}$/.test(formData.contact)) {
                                  //   error.contact = 'Enter a valid mobile number (9 digits only).'
                                  // }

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
                                      - Send OTP -
                                    </Button>
                                    {/* 🚨 Show OTP status message */}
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
                                      {/*  {submitting ?  'Verifying...' :'-Verify OTP-'} */}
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
                                {/* Preview OTP Email */}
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
                    }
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
