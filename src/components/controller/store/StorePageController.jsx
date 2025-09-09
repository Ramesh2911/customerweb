'use client'

import React, { useState, useEffect } from 'react'

import { Box, CircularProgress, Typography } from '@mui/material'

import ShopSection from '@/views/store-details/ShopSection'
import { fetchProductData } from './storeController'

/**
 * Store Page Controller - Handles data fetching and state management for store pages
 * Follows the Controller pattern by managing data and passing it to the view component
 */
export default function StorePageController({ vendorId, vendorName, vendorSlug }) {
  const [productData, setProductData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const loadProductData = async () => {
      if (!vendorId) {
        setError('Vendor ID is required')
        setLoading(false)

        return
      }

      try {
        setLoading(true)
        setError(null)

        console.log('StorePageController: Fetching data for vendor:', vendorId)

        const data = await fetchProductData(vendorId)

        console.log('StorePageController: Received data:', data)

        setProductData(data)
      } catch (err) {
        console.error('StorePageController: Error fetching product data:', err)
        setError('Failed to load store data. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadProductData()
  }, [vendorId])

  // Loading state
  if (loading) {
    return (
      <Box display='flex' flexDirection='column' alignItems='center' justifyContent='center' minHeight='60vh' gap={2}>
        <CircularProgress size={40} />
        <Typography variant='body1' color='text.secondary'>
          Loading store products...
        </Typography>
      </Box>
    )
  }

  // Error state
  if (error) {
    return (
      <Box
        display='flex'
        flexDirection='column'
        alignItems='center'
        justifyContent='center'
        minHeight='60vh'
        textAlign='center'
        gap={2}
      >
        <Typography variant='h6' color='error' gutterBottom>
          Error Loading Store
        </Typography>
        <Typography variant='body1' color='text.secondary'>
          {error}
        </Typography>
      </Box>
    )
  }

  // Check if no products are available
  const hasProducts =
    productData &&
    productData.productsData &&
    Object.keys(productData.productsData).length > 0 &&
    Object.values(productData.productsData).some(
      categoryProducts => Array.isArray(categoryProducts) && categoryProducts.length > 0
    )

  if (!hasProducts) {
    return (
      <Box
        display='flex'
        flexDirection='column'
        alignItems='center'
        justifyContent='center'
        minHeight='60vh'
        textAlign='center'
        gap={2}
      >
        <Box mb={2}>
          <i
            className='ri-store-3-line'
            style={{
              fontSize: '4rem',
              color: '#9e9e9e'
            }}
          />
        </Box>
        <Typography variant='h5' fontWeight={600} color='text.secondary' gutterBottom>
          No Products Added to the Store
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ opacity: 0.7 }}>
          This store doesn&apos;t have any products yet. Please check back later!
        </Typography>
      </Box>
    )
  }

  // Render the shop section view with the fetched data
  return (
    <ShopSection vendorId={vendorId} vendorName={vendorName} vendorSlug={vendorSlug} productDetails={productData} />
  )
}
