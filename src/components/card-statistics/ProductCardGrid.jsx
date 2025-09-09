'use client'

import React, { useState } from 'react'

import { Card, CardContent, CardMedia, Typography, Button, Box, Snackbar, Alert } from '@mui/material'

const ProductCardGrid = ({ product, onAddToCart, renderStars, onProductClick }) => {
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
        className='shadow-lg rounded-xl hover:shadow-xl transition-transform hover:-translate-y-1 dark:border dark:border-gray-500 cursor-pointer'
        sx={{ borderRadius: '16px', position: 'relative' }}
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
        <CardMedia
          component='img'
          height='300'
          image={product.image}
          alt={product.name}
          className='px-4 pt-4 pb-0 overflow-hidden mr-3'
          sx={{ borderRadius: '25px', overflow: 'hidden' }}
        />
        <CardContent className='space-y-2 pl-3'>
          <Typography variant='h6' fontWeight={600}>
            {product.name}
          </Typography>

          <Typography variant='body2' fontWeight={600}>
            {product.rating && renderStars(product.rating, product.reviewCount)} Reviews
          </Typography>

          <Box className='flex items-center gap-2'>
            <Typography color='primary' fontWeight={600}>
              ${product.price}
            </Typography>
            {product.originalPrice && (
              <Typography
                variant='body2'
                sx={{
                  textDecoration: 'line-through',
                  color: 'text.disabled'
                }}
              >
                ${product.originalPrice}
              </Typography>
            )}
          </Box>

          <Button
            variant='outlined'
            fullWidth
            sx={{
              textTransform: 'none',
              borderRadius: '8px',
              mt: 1
            }}
            onClick={handleAddToCart}
            className='border-2 border-gradient-to-t from-deligo-500 to-deligo-700 dark:text-deligo-50 '
          >
            <i className='ri-shopping-cart-2-line mr-2 dark:text-white ' />
            Add to Cart
          </Button>
        </CardContent>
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

export default ProductCardGrid
