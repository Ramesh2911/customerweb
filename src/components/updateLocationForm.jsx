'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'

import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  Paper,
  FormLabel,
  Select,
  FormControl,
  MenuItem,
  Divider,
  Chip,
  Snackbar,
  Alert
} from '@mui/material'

const GOOGLE_MAPS_API_KEY = 'AIzaSyCZ1jixNYbSRM21Uq82a6KXNO_FSpLUwaQ'

const LoadGoogleMapsScript = callback => {
  const scriptId = 'google-maps-script'

  if (document.getElementById(scriptId)) {
    callback()

    return
  }

  const script = document.createElement('script')

  script.id = scriptId
  script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places&callback=initMap`
  script.async = true
  script.defer = true
  document.body.appendChild(script)
  window.initMap = callback
}

const FetchLocationForm = ({
  countryList = [],
  initialLocation = null,
  onLocationChange = () => {},
  disabled = false
}) => {
  // Initialize location state
  const [location, setLocation] = useState(
    initialLocation?.latitude && initialLocation?.longitude
      ? {
          lat: parseFloat(initialLocation.latitude),
          lng: parseFloat(initialLocation.longitude)
        }
      : { lat: 20, lng: 0 }
  )

  const [formData, setFormData] = useState({
    country_id: initialLocation?.country_id || '',
    address: initialLocation?.address || '',
    pincode: initialLocation?.pincode || '',
    latitude: initialLocation?.latitude || '',
    longitude: initialLocation?.longitude || '',

    // Additional address components
    street_number: '',
    route: '',
    locality: '',
    administrative_area_level_2: '', // District/County
    administrative_area_level_1: '', // State/Province
    country: '',
    formatted_address: ''
  })

  const [errors, setErrors] = useState({})
  const [mapLoaded, setMapLoaded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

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

  // Handle new address field changes
  const handleNewAddressChange = useCallback(e => {
    const { name, value } = e.target

    setNewAddress(prev => ({
      ...prev,
      [name]: value
    }))
  }, [])

  // Handle location data changes from FetchLocationForm
  const handleLocationChange = useCallback(data => {
    setFormData(data)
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
  }, [])

  // Get user data from token
  const getUserFromToken = useCallback(() => {
    try {
      const tokenData = localStorage.getItem('tokenData')

      if (!tokenData) return null

      return JSON.parse(tokenData)
    } catch (error) {
      localStorage.removeItem('tokenData')

      return null
    }
  }, [])

  // Save address to API
  const saveNewAddress = useCallback(async () => {
    const user = getUserFromToken()

    if (!user || !user.userID) {
      showSnackbar('User not authenticated. Please login again.', 'error')

      return
    }

    // Removed required validation for Full Name and Mobile

    if (!selectedAddressType) {
      showSnackbar('Please select an address type.', 'warning')

      return
    }

    if (!newAddress.city || !newAddress.postal_code) {
      showSnackbar('Please fill in city and postal code.', 'warning')

      return
    }

    if (!formData.latitude || !formData.longitude) {
      showSnackbar('Please select a location on the map or use the current location feature.', 'warning')

      return
    }

    const lat = parseFloat(formData.latitude)
    const lng = parseFloat(formData.longitude)

    if (isNaN(lat) || isNaN(lng)) {
      showSnackbar('Invalid coordinates. Please select a valid location on the map.', 'error')

      return
    }

    try {
      setLoading(true)

      const addressData = {
        user_id: user.userID,
        type: selectedAddressType.id || selectedAddressType.type || 1,
        you_are_here: newAddress.you_are_here || selectedAddressType.type || 'Home',
        full_name: newAddress.full_name,
        mobile: newAddress.mobile,
        postal_code: newAddress.postal_code || '',
        country_code: formData.country_id || newAddress.country || 'US',
        lat: lat,
        lng: lng,
        address_line: formData.address || 'Address not specified'
      }

      const response = await window.axios.post('/api/address/save-address', addressData, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 10000
      })

      if (response.data && (response.data.message || response.data.success)) {
        showSnackbar('Address saved successfully!', 'success')
        setSelectedAddressType(null)
        setNewAddress({
          full_name: '',
          mobile: '',
          postal_code: '',
          country: ' ',
          you_are_here: '',
          latitude: '',
          longitude: ''
        })
        setFormData({
          country_id: '',
          address: '',
          pincode: '',
          latitude: '',
          longitude: ''
        })
      } else {
        showSnackbar('Failed to save address. Please try again.', 'error')
      }
    } catch (error) {
      let errorMessage = 'Error saving address. Please try again.'

      if (error.response?.data?.error) {
        errorMessage = `Error: ${error.response.data.error}`
      } else if (error.response?.status) {
        errorMessage = `HTTP Error ${error.response.status}: ${error.response.statusText}`
      }

      showSnackbar(errorMessage, 'error')
    } finally {
      setLoading(false)
    }
  }, [getUserFromToken, newAddress, formData])

  // Refs for DOM elements and Google Maps objects
  const addressRef = useRef()
  const countryRef = useRef()
  const mapRef = useRef()
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)
  const latRef = useRef()
  const lngRef = useRef()
  const autocompleteRef = useRef()
  const geocoderRef = useRef()
  const debounceTimerRef = useRef()

  // Parse address components from Google geocoding result
  const parseAddressComponents = result => {
    const components = {
      street_number: '',
      route: '',
      locality: '',
      administrative_area_level_2: '',
      administrative_area_level_1: '',
      country: '',
      postal_code: '',
      formatted_address: result.formatted_address || ''
    }

    if (result.address_components) {
      result.address_components.forEach(component => {
        const types = component.types

        if (types.includes('street_number')) {
          components.street_number = component.long_name
        }

        if (types.includes('route')) {
          components.route = component.long_name
        }

        if (types.includes('locality') || types.includes('sublocality_level_1')) {
          components.locality = component.long_name
        }

        if (types.includes('administrative_area_level_2')) {
          components.administrative_area_level_2 = component.long_name
        }

        if (types.includes('administrative_area_level_1')) {
          components.administrative_area_level_1 = component.long_name
        }

        if (types.includes('country')) {
          components.country = component.long_name
        }

        if (types.includes('postal_code')) {
          components.postal_code = component.long_name
        }
      })
    }

    return components
  }

  // Handle form field changes
  const handleChange = e => {
    const { name, value } = e.target
    let newErrors = { ...errors }

    // Basic validation
    if (!value && ['country_id', 'address', 'pincode'].includes(name)) {
      newErrors[name] = 'This field is required.'
    } else {
      delete newErrors[name]
    }

    setErrors(newErrors)

    const updatedFormData = { ...formData, [name]: value }

    setFormData(updatedFormData)

    // Notify parent component of changes
    onLocationChange({
      ...updatedFormData,
      latitude: location.lat.toString(),
      longitude: location.lng.toString()
    })
  }

  // Reverse geocode coordinates to address
  const reverseGeocode = (lat, lng) => {
    if (!geocoderRef.current) return

    geocoderRef.current.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results[0]) {
        const addressComponents = parseAddressComponents(results[0])

        // Find matching country from countryList
        const matchingCountry = countryList.find(
          country => country.label.toLowerCase() === addressComponents.country.toLowerCase()
        )

        const updatedFormData = {
          ...formData,
          address: addressComponents.formatted_address,
          pincode: addressComponents.postal_code,
          latitude: lat.toString(),
          longitude: lng.toString(),
          country_id: matchingCountry ? matchingCountry.id.toString() : '',

          // Additional components for comprehensive address data
          street_number: addressComponents.street_number,
          route: addressComponents.route,
          locality: addressComponents.locality,
          administrative_area_level_2: addressComponents.administrative_area_level_2,
          administrative_area_level_1: addressComponents.administrative_area_level_1,
          country: addressComponents.country,
          formatted_address: addressComponents.formatted_address
        }

        setFormData(updatedFormData)

        if (addressRef.current) {
          addressRef.current.value = addressComponents.formatted_address
        }

        // Notify parent component with comprehensive data
        onLocationChange(updatedFormData)
      }
    })
  }

  // Trigger geocode for manual address changes
  const triggerGeocode = () => {
    clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => {
      const address = addressRef.current?.value
      const country = countryRef.current?.value

      if (!address || !geocoderRef.current) return

      // Add country restriction if available
      const geocodeOptions = { address }

      if (country) {
        const selectedCountry = countryList.find(c => c.id === country)

        if (selectedCountry) {
          geocodeOptions.componentRestrictions = {
            country: countryCodeFromName(selectedCountry.label)
          }
        }
      }

      geocoderRef.current.geocode(geocodeOptions, (results, status) => {
        if (status === 'OK' && results[0]?.geometry?.location) {
          const location = results[0].geometry.location

          const coords = {
            lat: location.lat(),
            lng: location.lng()
          }

          setLocation(coords)
          placeMarker(coords, mapInstanceRef.current)
        }
      })
    }, 500)
  }

  // Initialize map and geocoder
  useEffect(() => {
    LoadGoogleMapsScript(() => {
      geocoderRef.current = new window.google.maps.Geocoder()

      const map = new window.google.maps.Map(mapRef.current, {
        center: location,
        zoom: location.lat === 20 && location.lng === 0 ? 2 : 15
      })

      mapInstanceRef.current = map

      const autocomplete = new window.google.maps.places.Autocomplete(addressRef.current, {
        types: ['geocode']
      })

      autocompleteRef.current = autocomplete

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace()

        if (place?.geometry?.location) {
          const coords = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng()
          }

          setLocation(coords)
          placeMarker(coords, map)

          // Parse comprehensive address data
          const addressComponents = parseAddressComponents(place)

          // Find matching country from countryList
          const matchingCountry = countryList.find(
            country => country.label.toLowerCase() === addressComponents.country.toLowerCase()
          )

          const updatedFormData = {
            ...formData,
            address: addressComponents.formatted_address,
            pincode: addressComponents.postal_code,
            latitude: coords.lat.toString(),
            longitude: coords.lng.toString(),
            country_id: matchingCountry ? matchingCountry.id.toString() : '',

            // Additional components for comprehensive address data
            street_number: addressComponents.street_number,
            route: addressComponents.route,
            locality: addressComponents.locality,
            administrative_area_level_2: addressComponents.administrative_area_level_2,
            administrative_area_level_1: addressComponents.administrative_area_level_1,
            country: addressComponents.country,
            formatted_address: addressComponents.formatted_address
          }

          setFormData(updatedFormData)
          onLocationChange(updatedFormData)
        }
      })

      map.addListener('click', e => {
        const coords = { lat: e.latLng.lat(), lng: e.latLng.lng() }

        setLocation(coords)
        placeMarker(coords, map)
        reverseGeocode(coords.lat, coords.lng)
      })

      // Place initial marker if we have coordinates
      if (location.lat !== 20 || location.lng !== 0) {
        placeMarker(location, map)
      }

      setMapLoaded(true)
    })
  }, [])

  // Update map when location changes
  useEffect(() => {
    if (mapInstanceRef.current && location) {
      mapInstanceRef.current.setCenter(location)
      mapInstanceRef.current.setZoom(15)

      // Update form data and notify parent
      const updatedFormData = {
        ...formData,
        latitude: location.lat.toString(),
        longitude: location.lng.toString()
      }

      setFormData(updatedFormData)
      onLocationChange(updatedFormData)
    }
  }, [location])

  // Place marker on map
  const placeMarker = (position, map) => {
    if (markerRef.current) {
      markerRef.current.setMap(null)
    }

    const marker = new window.google.maps.Marker({
      position,
      map,
      draggable: true
    })

    marker.addListener('dragend', e => {
      const newPos = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng()
      }

      setLocation(newPos)
      reverseGeocode(newPos.lat, newPos.lng)
    })

    if (latRef.current && lngRef.current) {
      latRef.current.value = position.lat
      lngRef.current.value = position.lng
    }

    markerRef.current = marker
  }

  // Get current location from browser
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.')

      return
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        }

        setLocation(coords)
        placeMarker(coords, mapInstanceRef.current)
        reverseGeocode(coords.lat, coords.lng)
      },
      error => {
        alert('Unable to retrieve your location.')
        console.error('Geolocation error:', error)
      }
    )
  }

  // Country code mapping
  const countryCodeFromName = country => {
    const countries = {
      'United States': 'us',
      Canada: 'ca',
      'United Kingdom': 'gb',
      Germany: 'de',
      France: 'fr',
      India: 'in',
      Australia: 'au',
      Brazil: 'br',
      Japan: 'jp',
      Portugal: 'pt',
      Spain: 'es',
      Italy: 'it',
      Belgium: 'be',
      Netherlands: 'nl',
      Luxembourg: 'lu'
    }

    return countries[country] || ''
  }

  // Handle country selection
  const handleCountryChange = e => {
    const selectedId = e.target.value
    const selectedCountry = countryList.find(country => country.id === selectedId)
    const countryCode = selectedCountry ? countryCodeFromName(selectedCountry.label) : ''

    const updatedFormData = { ...formData, country_id: selectedId }

    setFormData(updatedFormData)
    setErrors(prev => ({
      ...prev,
      country_id: !selectedId ? 'This field is required.' : undefined
    }))

    // Notify parent component
    onLocationChange({
      ...updatedFormData,
      latitude: location.lat.toString(),
      longitude: location.lng.toString()
    })

    if (!countryCode) return

    if (autocompleteRef.current) {
      autocompleteRef.current.setComponentRestrictions({ country: [countryCode] })
    }

    // Trigger geocode to update map when country changes
    triggerGeocode()
  }

  return (
    <Box className='mt-3'>
      {/* <Box className='bg-gradient-to-b from-blue-600 to-blue-800 rounded-2xl py-4 px-8 mb-4'>
        <Typography variant='h5' gutterBottom className='text-center text-white font-semibold text-xl capitalize m-0'>
          Location Finder
        </Typography>
      </Box> */}

      <Grid container spacing={4} className='py-4'>
        {/* Location Information Section */}
        <Grid item xs={12}>
          <Divider>
            <Chip
              label='Location Information'
              size='small'
              className='bg-gradient-to-r from-deligo-600 to-deligo-800 text-white text-sm p-2'
            />
          </Divider>
        </Grid>

        {/* Country Selection */}
        <Grid item xs={12} sm={6} md={6}>
          <FormControl fullWidth>
            <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Select Country</FormLabel>
            <Select
              inputRef={countryRef}
              onChange={handleCountryChange}
              value={formData.country_id}
              displayEmpty
              className='mt-2'
              fullWidth
              error={!!errors.country_id}
              disabled={disabled}
            >
              <MenuItem value=''>
                <em>-- Select Country --</em>
              </MenuItem>
              {countryList?.map(country => (
                <MenuItem key={country.id} value={country.id}>
                  {country.label}
                </MenuItem>
              ))}
            </Select>
            {errors.country_id && (
              <Typography color='error' variant='caption'>
                {errors.country_id}
              </Typography>
            )}
          </FormControl>
        </Grid>

        {/* Postcode */}
        <Grid item xs={12} sm={6} md={6}>
          <FormControl fullWidth>
            <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Postcode</FormLabel>
            <TextField
              name='pincode'
              placeholder='Enter Postcode'
              autoComplete='off'
              variant='outlined'
              fullWidth
              className='mt-2'
              value={formData.pincode}
              onChange={handleChange}
              error={!!errors.pincode}
              helperText={errors.pincode || ''}
              disabled={disabled}
            />
          </FormControl>
        </Grid>

        {/* Address Input */}
        <Grid item xs={12}>
          <FormControl fullWidth>
            <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }}>Enter Address</FormLabel>
            <TextField
              name='address'
              inputRef={addressRef}
              placeholder='Street, City, etc.'
              autoComplete='off'
              variant='outlined'
              fullWidth
              className='mt-2'
              onChange={e => {
                handleChange(e)
                triggerGeocode()
              }}
              multiline
              value={formData.address}
              error={!!errors.address}
              helperText={errors.address || ''}
              disabled={disabled}
              InputProps={{
                endAdornment: (
                  <Button
                    variant='contained'
                    color='primary'
                    onClick={handleUseCurrentLocation}
                    sx={{
                      position: 'absolute',
                      right: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      height: '36px',
                      minWidth: 'auto',
                      padding: '0 12px'
                    }}
                    disabled={disabled}
                  >
                    <i className='ri-map-pin-line mr-1' style={{ fontSize: '1rem' }} />
                    Current Location
                  </Button>
                )
              }}
              sx={{
                position: 'relative',
                '& .MuiOutlinedInput-root': {
                  paddingRight: '180px'
                }
              }}
            />
          </FormControl>
        </Grid>

        {/* Google Map */}
        <Grid item xs={12}>
          <Box
            id='map'
            ref={mapRef}
            sx={{
              height: 400,
              width: '100%',
              mt: 3,
              borderRadius: 2,
              border: '1px solid #e0e0e0'
            }}
          />
        </Grid>

        {/* Hidden inputs for coordinates */}
        <input type='hidden' name='latitude' ref={latRef} value={location.lat} />
        <input type='hidden' name='longitude' ref={lngRef} value={location.lng} />

        {/* Instructions */}
        {/* <Grid item xs={12}>
          <Box className='bg-blue-50 p-4 rounded-lg border border-blue-200'>
            <Typography variant='body2' color='text.secondary'>
              <strong>Instructions:</strong>
              <ul className='mt-2 ml-4'>
                <li>Select your country to enable location restrictions</li>
                <li>Type your address in the search box for autocomplete suggestions</li>
                <li>Click on the map to place a marker at a specific location</li>
                <li>Drag the marker to fine-tune the location</li>
                <li>Use "Current Location" button to get your exact GPS coordinates</li>
              </ul>
            </Typography>
          </Box>
        </Grid> */}
        {/* Save Address Button Section */}
        <Grid item xs={12} className='flex justify-end'>
          <Button
            variant='contained'
            onClick={saveNewAddress}
            disabled={loading}
            sx={{ backgroundColor: 'deligo.600', '&:hover': { backgroundColor: 'deligo.700' } }}
          >
            {loading ? 'Saving...' : 'Save Address'}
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
    </Box>
  )
}

export default FetchLocationForm
