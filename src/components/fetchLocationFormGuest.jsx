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
  Chip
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

  // Refs for DOM elements and Google Maps objects
  const addressRef = useRef()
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

  // Async function to geocode address and update form data
  const geocodeAddressAsync = async address => {
    return new Promise((resolve, reject) => {
      if (!geocoderRef.current || !address.trim()) {
        reject(new Error('No geocoder available or empty address'))

        return
      }

      geocoderRef.current.geocode({ address }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const addressComponents = parseAddressComponents(results[0])
          const location = results[0].geometry.location

          // Find matching country from countryList
          const matchingCountry = countryList.find(
            country => country.label.toLowerCase() === addressComponents.country.toLowerCase()
          )

          const coords = {
            lat: location.lat(),
            lng: location.lng()
          }

          const locationData = {
            address: addressComponents.formatted_address,
            pincode: addressComponents.postal_code,
            latitude: coords.lat.toString(),
            longitude: coords.lng.toString(),
            country_id: matchingCountry ? matchingCountry.id.toString() : '',
            street_number: addressComponents.street_number,
            route: addressComponents.route,
            locality: addressComponents.locality,
            administrative_area_level_2: addressComponents.administrative_area_level_2,
            administrative_area_level_1: addressComponents.administrative_area_level_1,
            country: addressComponents.country,
            formatted_address: addressComponents.formatted_address,
            coordinates: coords
          }

          resolve(locationData)
        } else {
          reject(new Error(`Geocoding failed: ${status}`))
        }
      })
    })
  }

  // Async function to reverse geocode coordinates
  const reverseGeocodeAsync = async (lat, lng) => {
    return new Promise((resolve, reject) => {
      if (!geocoderRef.current) {
        reject(new Error('No geocoder available'))

        return
      }

      geocoderRef.current.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const addressComponents = parseAddressComponents(results[0])

          // Find matching country from countryList
          const matchingCountry = countryList.find(
            country => country.label.toLowerCase() === addressComponents.country.toLowerCase()
          )

          const locationData = {
            address: addressComponents.formatted_address,
            pincode: addressComponents.postal_code,
            latitude: lat.toString(),
            longitude: lng.toString(),
            country_id: matchingCountry ? matchingCountry.id.toString() : '',
            street_number: addressComponents.street_number,
            route: addressComponents.route,
            locality: addressComponents.locality,
            administrative_area_level_2: addressComponents.administrative_area_level_2,
            administrative_area_level_1: addressComponents.administrative_area_level_1,
            country: addressComponents.country,
            formatted_address: addressComponents.formatted_address
          }

          resolve(locationData)
        } else {
          reject(new Error(`Reverse geocoding failed: ${status}`))
        }
      })
    })
  }

  // Handle form field changes with async address processing
  const handleChange = async e => {
    const { name, value } = e.target
    let newErrors = { ...errors }

    // Basic validation - remove country_id and pincode from required fields since they're auto-populated
    if (!value && ['address'].includes(name)) {
      newErrors[name] = 'This field is required.'
    } else {
      delete newErrors[name]
    }

    setErrors(newErrors)

    const updatedFormData = { ...formData, [name]: value }

    setFormData(updatedFormData)

    // If address field is being changed, automatically geocode and populate country/postcode
    if (name === 'address' && value.trim()) {
      try {
        // Debounce the geocoding to avoid too many API calls
        clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = setTimeout(async () => {
          try {
            const locationData = await geocodeAddressAsync(value)

            // Update form data with geocoded information
            const completeFormData = {
              ...updatedFormData,
              ...locationData
            }

            setFormData(completeFormData)
            setLocation(locationData.coordinates)

            // Update map marker
            if (mapInstanceRef.current) {
              placeMarker(locationData.coordinates, mapInstanceRef.current)
            }

            // Store in localStorage for later use
            try {
              localStorage.setItem(
                'tokenData',
                JSON.stringify({
                  userLatitude: locationData.latitude,
                  userLongitude: locationData.longitude,
                  userAddressLine: locationData.address,
                  userCountryCode: locationData.country || locationData.country_id || '',
                  userPostalCode: locationData.pincode || ''
                })
              )
            } catch (err) {
              console.warn('Failed to save to localStorage:', err)
            }

            // Notify parent component with comprehensive data
            onLocationChange(completeFormData)
          } catch (error) {
            console.warn('Geocoding failed:', error.message)

            // Still notify parent with current data even if geocoding fails
            onLocationChange({
              ...updatedFormData,
              latitude: location.lat.toString(),
              longitude: location.lng.toString()
            })
          }
        }, 800) // Increased debounce time for better UX
      } catch (error) {
        console.warn('Error setting up geocoding:', error)
      }
    } else {
      // For non-address changes, just notify parent with current location
      onLocationChange({
        ...updatedFormData,
        latitude: location.lat.toString(),
        longitude: location.lng.toString(),
        userPostalCode: updatedFormData.pincode || ''
      })
    }
  }

  // Reverse geocode coordinates to address (updated to use async function)
  const reverseGeocode = useCallback(
    async (lat, lng) => {
      if (!geocoderRef.current) {
        console.warn('No geocoder available')

        return
      }

      return new Promise((resolve, reject) => {
        geocoderRef.current.geocode({ location: { lat, lng } }, (results, status) => {
          if (status === 'OK' && results[0]) {
            const addressComponents = parseAddressComponents(results[0])

            // Find matching country from countryList
            const matchingCountry = countryList.find(
              country => country.label.toLowerCase() === addressComponents.country.toLowerCase()
            )

            const locationData = {
              address: addressComponents.formatted_address,
              pincode: addressComponents.postal_code,
              latitude: lat.toString(),
              longitude: lng.toString(),
              country_id: matchingCountry ? matchingCountry.id.toString() : '',
              street_number: addressComponents.street_number,
              route: addressComponents.route,
              locality: addressComponents.locality,
              administrative_area_level_2: addressComponents.administrative_area_level_2,
              administrative_area_level_1: addressComponents.administrative_area_level_1,
              country: addressComponents.country,
              formatted_address: addressComponents.formatted_address
            }

            const updatedFormData = {
              ...formData,
              ...locationData
            }

            setFormData(updatedFormData)

            if (addressRef.current) {
              addressRef.current.value = locationData.address
            }

            // Persist location data in localStorage
            try {
              localStorage.setItem(
                'tokenData',
                JSON.stringify({
                  userLatitude: locationData.latitude,
                  userLongitude: locationData.longitude,
                  userAddressLine: locationData.address,
                  userCountryCode: locationData.country || locationData.country_id || '',
                  userPostalCode: locationData.pincode || ''
                })
              )
            } catch (err) {
              console.warn('Failed to save to localStorage:', err)
            }

            // Notify parent component with comprehensive data
            onLocationChange(updatedFormData)
            resolve(locationData)
          } else {
            console.warn(`Reverse geocoding failed: ${status}`)

            // Still update coordinates even if reverse geocoding fails
            const basicLocationData = {
              ...formData,
              latitude: lat.toString(),
              longitude: lng.toString()
            }

            setFormData(basicLocationData)
            onLocationChange(basicLocationData)
            reject(new Error(`Reverse geocoding failed: ${status}`))
          }
        })
      })
    },
    [formData, onLocationChange, countryList]
  )

  // Trigger geocode for manual address changes (updated to use async function)
  const triggerGeocode = async () => {
    clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(async () => {
      const address = addressRef.current?.value

      if (!address || !geocoderRef.current) return

      try {
        const locationData = await geocodeAddressAsync(address)

        setLocation(locationData.coordinates)

        if (mapInstanceRef.current) {
          placeMarker(locationData.coordinates, mapInstanceRef.current)
        }

        // Update form data
        const updatedFormData = {
          ...formData,
          ...locationData
        }

        setFormData(updatedFormData)
        onLocationChange(updatedFormData)
      } catch (error) {
        console.warn('Manual geocoding failed:', error.message)
      }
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

          // Store in localStorage
          try {
            localStorage.setItem(
              'tokenData',
              JSON.stringify({
                userLatitude: updatedFormData.latitude,
                userLongitude: updatedFormData.longitude,
                userAddressLine: updatedFormData.address,
                userCountryCode: updatedFormData.country || updatedFormData.country_id || '',
                userPostalCode: updatedFormData.pincode || ''
              })
            )
          } catch (err) {
            console.warn('Failed to save to localStorage:', err)
          }

          onLocationChange(updatedFormData)
        }
      })

      map.addListener('click', async e => {
        const coords = { lat: e.latLng.lat(), lng: e.latLng.lng() }

        setLocation(coords)
        placeMarker(coords, map)
        await reverseGeocode(coords.lat, coords.lng)
      })

      // Place initial marker if we have coordinates
      if (location.lat !== 20 || location.lng !== 0) {
        placeMarker(location, map)
      }

      setMapLoaded(true)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location])

  // Place marker on map
  const placeMarker = useCallback(
    (position, map) => {
      if (markerRef.current) {
        markerRef.current.setMap(null)
      }

      const marker = new window.google.maps.Marker({
        position,
        map,
        draggable: true
      })

      marker.addListener('dragend', async e => {
        const newPos = {
          lat: e.latLng.lat(),
          lng: e.latLng.lng()
        }

        setLocation(newPos)
        await reverseGeocode(newPos.lat, newPos.lng)
      })

      if (latRef.current && lngRef.current) {
        latRef.current.value = position.lat
        lngRef.current.value = position.lng
      }

      markerRef.current = marker
    },
    [reverseGeocode]
  )

  // Get current location from browser
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.')

      return
    }

    navigator.geolocation.getCurrentPosition(
      async position => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        }

        setLocation(coords)
        placeMarker(coords, mapInstanceRef.current)
        await reverseGeocode(coords.lat, coords.lng)
      },
      error => {
        alert('Unable to retrieve your location.')
        console.error('Geolocation error:', error)
      }
    )
  }

  // Country code mapping (kept for internal use)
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

        {/* Country Selection - Commented out - Auto-populated from address */}
        {/* <Grid item xs={12} sm={6} md={6}>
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
        </Grid> */}

        {/* Postcode - Commented out - Auto-populated from address */}
        {/* <Grid item xs={12} sm={6} md={6}>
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
        </Grid> */}

        {/* Address Input */}
        <Grid item xs={12}>
          <FormControl fullWidth>
            <FormLabel sx={{ fontSize: 16, fontWeight: 600 }}>Enter Address</FormLabel>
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
          {/* <Typography variant='body2' mt={2} className='text-center'>
            <strong>Current Coordinates:</strong>
            <span className='ml-2'>
              <strong>Lat:</strong> {location.lat.toFixed(6)} | <strong>Lng:</strong> {location.lng.toFixed(6)}
            </span>
          </Typography> */}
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
      </Grid>
    </Box>
  )
}

export default FetchLocationForm
