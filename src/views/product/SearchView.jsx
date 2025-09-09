'use client'

import React, { useState, useEffect } from 'react'

import Link from 'next/link'

import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Chip,
  Button,
  Paper,
  Divider,
  Snackbar,
  Alert
} from '@mui/material'

// Hook Imports
import { useCart } from '@/hooks/useCart'

/**
 * SearchView component for displaying product search results
 */
export default function SearchView({ results, searchQuery, count }) {
  const { updateCartCount } = useCart()
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [snackbarMessage, setSnackbarMessage] = useState('')
  const [snackbarSeverity, setSnackbarSeverity] = useState('success')
  const [userId, setUserId] = useState('')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const tokenData = localStorage.getItem('tokenData')

        if (tokenData) {
          const token = JSON.parse(tokenData)

          if (token?.userID) {
            setUserId(token.userID)
          }
        }
      } catch (error) {
        console.error('Error parsing token data:', error)
      }
    }
  }, [])

  // Function to update cart in the database
  const updateCart = async product => {
    try {
      // Prepare payload for API
      const payload = {
        user_id: userId,
        product_id: product.id, // Use id instead of pid
        parent_categor_id: product.parent_category_id || null,
        product_name: product.product_name,
        sku: product.sku || '',
        quantity: 1,
        unit_price: product.price,
        total_price: product.price,
        tax_amount: 0,
        total_amount: product.price,
        vendor_id: product.vendor_id
      }

      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      return result
    } catch (error) {
      console.error('Error updating cart:', error)
      throw error
    }
  }

  // Add to cart handler
  const handleAddToCart = async product => {
    if (!userId) {
      setSnackbarMessage('Please login to add items to cart')
      setSnackbarSeverity('warning')
      setSnackbarOpen(true)

      return
    }

    try {
      console.log('Adding product to cart:', product)
      const result = await updateCart(product)

      console.log('Cart API result:', result)

      if (result.status === 200) {
        setSnackbarMessage('Product added to cart!')
        setSnackbarSeverity('success')
        setSnackbarOpen(true)

        // Update cart count in navbar
        updateCartCount()
      } else {
        console.error('Failed to add to cart:', result)
        setSnackbarMessage('Failed to add product to cart')
        setSnackbarSeverity('error')
        setSnackbarOpen(true)
      }
    } catch (error) {
      console.error('Error in handleAddToCart:', error)
      setSnackbarMessage('Error adding product to cart')
      setSnackbarSeverity('error')
      setSnackbarOpen(true)
    }
  }

  if (count === 0) {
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
            className='ri-search-line text-gray-800 dark:text-white'
            style={{
              fontSize: '4rem'
            }}
          />
        </Box>
        <Typography variant='h5' fontWeight={600} color='text.secondary' gutterBottom>
          No Products Found
        </Typography>
        <Typography
          variant='body1'
          color='text.secondary'
          //sx={{ opacity: 0.7 }}
          className=' text-gray-500 dark:text-orange-500'
        >
          {searchQuery ? `No products found for ${searchQuery}` : 'Try searching for a product'}
        </Typography>
      </Box>
    )
  }

  return (
    <Box>
      <Box className='mt-0 lg:p-6 md:p-6 p-2 mb-6 bg-slate-100 dark:bg-slate-900'>
        <Typography variant='h4' fontWeight={600} gutterBottom>
          Search Results
        </Typography>
        <Typography variant='body1' color='text.secondary' className='font-semibold'>
          Found {count} product{count !== 1 ? 's' : ''} for &quot;{searchQuery}&quot;
        </Typography>
        <Divider sx={{ mt: 2 }} />

        <Grid container spacing={3} className='mt-4'>
          {results.map((product, index) => (
            <Grid item xs={12} sm={6} md={3} key={product.id || index}>
              <Card className='h-full hover:shadow-lg transition-shadow duration-300 rounded p-4'>
                <CardMedia
                  component='img'
                  height='200'
                  image={
                    product.product_image
                      ? `/asset/product/${product.product_image}`
                      : '/asset/product/product-sample.jpg'
                  }
                  alt={product.product_name}
                  className='object-cover rounded-sm'
                />
                <CardContent className='flex-1 flex flex-col px-0 pb-0'>
                  <Typography variant='h6' fontWeight={600} gutterBottom className='line-clamp-2'>
                    {product.product_name}
                  </Typography>

                  <Typography variant='body2' color='text.secondary' className='mb-2 line-clamp-2'>
                    {product.product_short || product.product_desc || 'No description available'}
                  </Typography>

                  <Box className='flex items-center gap-2 mb-2'>
                    <Typography variant='h6' color='primary' fontWeight={600}>
                      ₹{product.price}
                    </Typography>
                    {product.mrp_price && product.mrp_price > product.price && (
                      <Typography variant='body2' color='text.secondary' sx={{ textDecoration: 'line-through' }}>
                        ₹{product.mrp_price}
                      </Typography>
                    )}
                  </Box>

                  <Box className='flex items-center justify-between mb-3'>
                    <Chip label={product.company_name || 'Store'} size='small' variant='outlined' color='primary' />
                    {product.stock_quantity > 0 ? (
                      <Chip label='In Stock' size='small' color='success' />
                    ) : (
                      <Chip label='Out of Stock' size='small' color='error' />
                    )}
                  </Box>

                  <Box className='mt-auto space-y-2'>
                    <Button
                      variant='contained'
                      color='primary'
                      fullWidth
                      size='small'
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock_quantity <= 0 || !userId}
                      className='bg-gradient-to-r from-deligo-800 to-deligo-600 text-white'
                    >
                      {!userId ? 'Login to Add' : product.stock_quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
                    </Button>
                    <Button
                      variant='outlined'
                      color='primary'
                      fullWidth
                      size='small'
                      component={Link}
                      href={`/store/${product.company_name?.toLowerCase().replace(/\s+/g, '-')}-${btoa(product.vendor_id)}`}
                    >
                      View Store
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          severity={snackbarSeverity}
          onClose={() => setSnackbarOpen(false)}
          sx={{
            width: '100%',
            backgroundColor:
              snackbarSeverity === 'success' ? '#4caf50' : snackbarSeverity === 'warning' ? '#ff9800' : '#f44336',
            color: '#ffffff'
          }}
          className='font-semibold p-1'
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}
