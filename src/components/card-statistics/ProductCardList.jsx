'use client'

import React, { useState } from 'react'

import { Card, CardContent, CardMedia, Typography, Button, Box, Snackbar, Alert } from '@mui/material'

// ...existing code...
// Helper function to render star ratings
const renderStars = (rating, reviews) => {
  const stars = []
  const fullStars = Math.floor(rating)
  const hasHalfStar = rating % 1 !== 0

  // Add full stars
  for (let i = 0; i < fullStars; i++) {
    stars.push(<i key={`full-${i}`} className='ri-star-fill text-yellow-400' style={{ fontSize: '16px' }} />)
  }

  // Add half star if needed
  if (hasHalfStar) {
    stars.push(<i key='half' className='ri-star-half-fill text-yellow-400' style={{ fontSize: '16px' }} />)
  }

  // Add empty stars to make 5 total
  const emptyStars = 5 - Math.ceil(rating)

  for (let i = 0; i < emptyStars; i++) {
    stars.push(<i key={`empty-${i}`} className='ri-star-line text-gray-300' style={{ fontSize: '16px' }} />)
  }

  return (
    <Box className='flex items-center gap-1'>
      {stars}
      {reviews && (
        <Typography variant='caption' color='text.secondary' className='ml-1'>
          ({reviews})
        </Typography>
      )}
    </Box>
  )
}

const ProductCardList = ({ product, onAddToCart, onProductClick }) => {
  // Snackbar state for notifications
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' })

  // Helper function to show snackbar messages
  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity })
  }

  // Handle add to cart with authentication check
  const handleAddToCart = e => {
    e.stopPropagation()

    // Check token data for authentication
    const tokenData = JSON.parse(localStorage.getItem('tokenData') || 'null')

    if (!tokenData || !tokenData.userLoggedIn) {
      showSnackbar('Please sign in to add items to your cart', 'warning')

      return
    }

    // User is authenticated, proceed with add to cart
    onAddToCart(product)
  }

  return (
    <>
      <Card
        className='shadow-md rounded-lg hover:shadow-lg transition-shadow dark:bg-gray-900 dark:bg-opacity-25 p-2 cursor-pointer'
        sx={{ borderRadius: '12px', position: 'relative' }}
        onClick={() => onProductClick && onProductClick(product)}
      >
        {product.offer && (
          <Box
            sx={{
              position: 'absolute',
              top: 8,
              left: 8,
              backgroundColor: '#ff4444',
              color: 'white',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: 600,
              zIndex: 1
            }}
          >
            {product.offer}
          </Box>
        )}
        <Box className='flex flex-row p-2'>
          <CardMedia
            component='img'
            sx={{
              width: 200,
              height: 150,
              borderTopLeftRadius: '12px',
              borderBottomLeftRadius: '12px'
            }}
            image={product.image}
            alt={product.name}
            className='rounded-xl overview-hidden'
          />
          <CardContent className='flex-1 flex flex-col justify-between p-4'>
            <Box className='flex justify-between items-center flex-wrap'>
              <Box>
                <Typography variant='h6' fontWeight={600} gutterBottom>
                  {product.name}
                </Typography>

                <Box className='mb-2'>{product.rating && renderStars(product.rating, product.reviews)} Ratings</Box>

                <Typography variant='body2' color='text.secondary' className='mb-3'>
                  {product.description}
                </Typography>

                <Box className='flex items-center gap-2'>
                  <Typography variant='h6' color='primary' fontWeight={600}>
                    €{product.price}
                  </Typography>
                  {product.originalPrice && (
                    <Typography
                      variant='body2'
                      sx={{
                        textDecoration: 'line-through',
                        color: 'text.disabled'
                      }}
                    >
                      €{product.originalPrice}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box className='flex justify-end mt-3'>
                <Button
                  variant='contained'
                  color='primary'
                  sx={{
                    textTransform: 'none',
                    borderRadius: '8px',
                    minWidth: '120px'
                  }}
                  onClick={handleAddToCart}
                >
                  <i className='ri-shopping-cart-2-line mr-2 text-white' />
                  Add to Cart
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Box>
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
            color: 'white',
            fontWeight: 600,
            '& .MuiAlert-icon': {
              color: 'white'
            },
            '& .MuiAlert-action': {
              color: 'white'
            }
          }}
          className={`p-1 ${
            snackbar.severity === 'success'
              ? 'bg-green-600'
              : snackbar.severity === 'error'
                ? 'bg-red-500'
                : snackbar.severity === 'warning'
                  ? 'bg-orange-600'
                  : 'bg-blue-500'
          }`}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  )
}

export default ProductCardList
