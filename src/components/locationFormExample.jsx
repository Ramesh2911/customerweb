'use client'

import React, { useState, useEffect } from 'react'

import { Box, Typography, Paper } from '@mui/material'

import axios from 'axios'

import FetchLocationForm from './fetchLocationFormGuest'

// Example component showing how to use FetchLocationForm
const LocationFormExample = () => {
  const [countryList, setCountryList] = useState([])

  const [locationData, setLocationData] = useState({
    country_id: '',
    address: '',
    pincode: '',
    latitude: '',
    longitude: ''
  })

  // Fetch countries when component mounts
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await axios.get('/api/address-list')

        if (response.data && response.data.countries) {
          setCountryList(response.data.countries)
        }
      } catch (error) {
        console.error('Error fetching countries:', error)
      }
    }

    fetchCountries()
  }, [])

  // Handle location changes from FetchLocationForm
  const handleLocationChange = data => {
    console.log('Location data received:', data)
    setLocationData(data)
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant='h4' sx={{ mb: 3 }}>
        Location Form Example
      </Typography>

      <FetchLocationForm
        countryList={countryList}
        initialLocation={locationData}
        onLocationChange={handleLocationChange}
        disabled={false}
      />

      {/* Display the current location data */}
      <Paper sx={{ p: 2, mt: 3 }}>
        <Typography variant='h6' sx={{ mb: 2 }}>
          Current Location Data:
        </Typography>
        <pre>{JSON.stringify(locationData, null, 2)}</pre>
      </Paper>
    </Box>
  )
}

export default LocationFormExample
