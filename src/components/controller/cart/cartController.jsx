'use client'

import React, { useState, useEffect, useCallback } from 'react'

import axios from 'axios'

import { Box, Grid, Card, CardContent, Typography, Button, IconButton, Divider, Paper } from '@mui/material'

import CartView from '@/views/cart/cart'

import Loader from '@/components/loader'
import { getDistanceInfo } from '@/utils/distanceCalculator'

const CartControllerPage = () => {
  const [loading, setLoading] = useState(false)
  const [userId, setUserId] = useState('')
  const [cartStores, setCartStores] = useState([])
  const [latitude, setLatitude] = useState(0)
  const [longitude, setLongitude] = useState(0)

  useEffect(() => {
    const token = JSON.parse(localStorage.getItem('tokenData'))

    console.log('User token data:', token)

    if (token && token.userID) {
      setUserId(token.userID)
      setLatitude(token.userLatitude)
      setLongitude(token.userLongitude)
    }

    // Get user's current location if not available from token
    if (!token?.userLatitude || !token?.userLongitude) {
      getCurrentLocation()
    }

    console.log('token', token)
  }, [])

  // Function to get user's current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          const { latitude: currentLat, longitude: currentLng } = position.coords

          setLatitude(currentLat)
          setLongitude(currentLng)
          console.log('Current location:', currentLat, currentLng)
        },
        error => {
          console.error('Error getting location:', error)

          // Set default location or handle error
          setLatitude(0)
          setLongitude(0)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 600000 // 10 minutes
        }
      )
    } else {
      console.error('Geolocation is not supported by this browser.')
    }
  }

  const fetchCartData = useCallback(async () => {
    if (!userId) return

    try {
      setLoading(true)
      console.log('Fetching cart items for user:', userId)

      const response = await axios.post('/api/cart/get-item', {
        userId: userId
      })

      console.log('API Response:', response.data)

      if (response.data.success && response.data.data) {
        const cartItems = response.data.data

        console.log('Fetched cart items:', cartItems)

        // Group cart items by vendor/store
        const storeMap = new Map()

        cartItems.forEach((item, index) => {
          // Use vendor_id as the primary store identifier
          const storeId = item.vendor_id || 'default-store'

          const storeName =
            item.company_name || item.shop_name || item.vendor_name || item.store_name || 'Unknown Store'

          if (!storeMap.has(storeId)) {
            // Calculate distance from user to vendor using helper function
            const vendorLat = parseFloat(item.latitude || 0)
            const vendorLng = parseFloat(item.longitude || 0)

            const distanceInfo = getDistanceInfo(latitude, longitude, vendorLat, vendorLng)

            storeMap.set(storeId, {
              id: storeId,
              name: storeName,
              logo: item.shop_logo || item.vendor_logo || '/asset/shop.png',
              deliveryFee: parseFloat(item.delivery_fee || 0),
              taxRate: parseFloat(item.tax_rate || 0.05),
              longitude: vendorLng,
              latitude: vendorLat,
              distance: distanceInfo.distance,
              distanceText: distanceInfo.formatted,
              distanceAvailable: distanceInfo.isAvailable,
              products: []
            })
          }

          const store = storeMap.get(storeId)

          // Check if product already exists in store.products
          const existingProduct = store.products.find(p => p.id === (item.product_id || `p-${index}`))

          if (existingProduct) {
            // Merge quantity
            existingProduct.qty += parseInt(item.quantity || 1)
          } else {
            store.products.push({
              id: item.product_id || `p-${index}`,
              name: item.product_name || `Product ${index + 1}`,
              desc: item.product_description || item.description || 'Fresh and quality product',
              img: item.product_image || item.image || '/asset/product/product-sample.jpg',
              price: parseFloat(item.unit_price || item.price || 0),
              qty: parseInt(item.quantity || 1),
              max: parseInt(item.max_quantity || item.stock_quantity || 99),
              cartId: item.coid // Include cart ID for update/remove operations
            })
          }
        })

        const transformedStores = Array.from(storeMap.values())

        console.log('Transformed cart data:', transformedStores)
        setCartStores(transformedStores)
      } else {
        console.log('API returned no data or unsuccessful response')
        setCartStores([])
      }
    } catch (error) {
      console.error('Error fetching cart data:', error)
      setCartStores([])
    } finally {
      setLoading(false)
    }
  }, [userId, latitude, longitude])

  useEffect(() => {
    if (userId) {
      fetchCartData()
    }
  }, [userId, fetchCartData])

  // Callback function to refresh cart data when updates occur
  const handleCartUpdate = () => {
    //fetchCartData()
  }

  return (
    <Paper sx={{ padding: 10, marginTop: 2 }}>
      <Typography variant='h4' className='font-semibold text-deligo-600'>
        My Cart Items
      </Typography>
      <Divider sx={{ marginY: 2 }} />
      <Box>
        {loading ? (
          <Box className='items-center min-h-[200px]'>
            <Loader />
            {/* <Box width='100vw'>
            <Typography className='font-semibold text-deligo-600 mt-3'>Loading cart...</Typography>
          </Box> */}
          </Box>
        ) : cartStores.length > 0 ? (
          <CartView storeData={cartStores} onCartUpdate={handleCartUpdate} />
        ) : (
          <Box className='flex flex-col justify-center items-center min-h-[400px] text-center'>
            <i className='ri-shopping-cart-2-line text-deligo-600' style={{ fontSize: 80 }} />
            <Typography variant='h5' color='text.secondary' className='mb-4'>
              Your cart is empty
            </Typography>
            <Typography variant='body1' color='text.secondary' className='mb-6'>
              Start adding items to your cart to see them here
            </Typography>
            <Button variant='contained' href='/' className='px-6 py-2'>
              Continue Shopping
            </Button>
          </Box>
        )}
      </Box>
    </Paper>
  )
}

export default CartControllerPage
