'use client'

import React, { useState, useEffect, useCallback } from 'react'

import axios from 'axios'
import { Box, Typography } from '@mui/material'

import AddressManager from '@/components/address/AddressManager'
import Loader from '@/components/loader'

/**
 * Example component showing how to use AddressManager separately
 * This can be used in checkout pages, profile pages, or any other place where address management is needed
 */
const ExampleAddressUsage = () => {
  const [userData, setUserData] = useState(null)
  const [allAddresses, setAllAddresses] = useState([])
  const [addressTypes, setAddressTypes] = useState([])
  const [loading, setLoading] = useState(false)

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

  // Fetch address types from API
  const fetchAddressTypes = useCallback(async () => {
    try {
      const response = await axios.post('/api/address/address-type', {
        userId: userData?.userID || 'dummy',
        addressType: 'all'
      })

      if (response.data && response.data.data) {
        setAddressTypes(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching address types:', error)

      // Fallback to default address types
      setAddressTypes([
        { id: 1, type: 'Home' },
        { id: 2, type: 'Work' },
        { id: 3, type: 'Other' }
      ])
    }
  }, [userData?.userID])

  // Fetch addresses function that can be reused
  const fetchAddresses = useCallback(async () => {
    if (!userData?.userID) return

    try {
      setLoading(true)

      // Fetch all user addresses
      const allAddressesResponse = await axios.get(`/api/address/get-user-addresses?userId=${userData.userID}`)

      if (
        allAddressesResponse.data &&
        allAddressesResponse.data.status === 200 &&
        Array.isArray(allAddressesResponse.data.data)
      ) {
        setAllAddresses(allAddressesResponse.data.data)
      } else {
        setAllAddresses([])
      }
    } catch (error) {
      console.error('Failed to fetch addresses:', error)
      setAllAddresses([])
    } finally {
      setLoading(false)
    }
  }, [userData?.userID])

  // Load user data on component mount
  useEffect(() => {
    const loadUserData = () => {
      const user = getUserFromToken()

      if (user) {
        const userDataObj = {
          userID: user.userID,
          userEmail: user.userEmail,
          userMobile: user.userMobile,
          userFullname: user.userFullname,
          userFirstName: user.userFirstName,
          userLastName: user.userLastName,
          userPrefix: user.userPrefix,
          userLatitude: user.userLatitude,
          userLongitude: user.userLongitude
        }

        setUserData(userDataObj)
      }
    }

    loadUserData()

    // Listen for token updates
    const handleTokenUpdate = () => {
      console.log('ExampleAddressUsage: Token updated, refreshing user data...')
      loadUserData()
    }

    window.addEventListener('tokenUpdated', handleTokenUpdate)

    return () => {
      window.removeEventListener('tokenUpdated', handleTokenUpdate)
    }
  }, [])

  // Fetch addresses when userData changes
  useEffect(() => {
    if (userData?.userID) {
      fetchAddresses()
    }
  }, [userData?.userID, fetchAddresses])

  // Fetch address types when component mounts
  useEffect(() => {
    fetchAddressTypes()
  }, [userData?.userID, fetchAddressTypes])

  if (loading) {
    return <Loader />
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography variant='h4' fontWeight='bold' sx={{ mb: 3 }}>
        Address Management Example
      </Typography>

      <Typography variant='body1' sx={{ mb: 3, color: 'text.secondary' }}>
        This is an example of how to use the AddressManager component separately. You can customize the props to control
        which features are enabled.
      </Typography>

      {/* Example 1: Full-featured address manager */}
      <Typography variant='h6' sx={{ mt: 4, mb: 2 }}>
        Full-Featured Address Manager
      </Typography>
      <AddressManager
        userData={userData}
        allAddresses={allAddresses}
        addressTypes={addressTypes}
        onRefreshAddresses={fetchAddresses}
        showTitle={true}
        allowAdd={true}
        allowEdit={true}
        allowDelete={true}
        allowToggle={true}
      />

      {/* Example 2: Read-only address display */}
      <Typography variant='h6' sx={{ mt: 6, mb: 2 }}>
        Read-Only Address Display (for checkout/order pages)
      </Typography>
      <AddressManager
        userData={userData}
        allAddresses={allAddresses}
        addressTypes={addressTypes}
        onRefreshAddresses={fetchAddresses}
        showTitle={false}
        allowAdd={false}
        allowEdit={false}
        allowDelete={false}
        allowToggle={false}
      />

      {/* Example 3: Address manager with limited features */}
      <Typography variant='h6' sx={{ mt: 6, mb: 2 }}>
        Limited Address Manager (add & toggle only)
      </Typography>
      <AddressManager
        userData={userData}
        allAddresses={allAddresses}
        addressTypes={addressTypes}
        onRefreshAddresses={fetchAddresses}
        showTitle={true}
        allowAdd={true}
        allowEdit={false}
        allowDelete={false}
        allowToggle={true}
      />
    </Box>
  )
}

export default ExampleAddressUsage
