'use client'

import React, { useState } from 'react'

import {
  Dialog,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Button,
  Box,
  Grid,
  Chip,
  Rating,
  Divider,
  Badge,
  Snackbar,
  Alert
} from '@mui/material'

import ProductRating from '@/components/rating/ProductRating'

const ProductDetailsModal = ({ product, open, onClose, onAddToCart, renderStars }) => {
  const [quantity, setQuantity] = useState(1)

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' })

  // Helper function to show snackbar messages
  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity })
  }

  const handleQuantityChange = change => {
    const newQuantity = quantity + change

    if (newQuantity >= 1 && newQuantity <= (product.stock_quantity || 999)) {
      setQuantity(newQuantity)
    }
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

    const productWithQuantity = {
      ...product,
      quantity: quantity
    }

    // Call parent's onAddToCart function
    onAddToCart(productWithQuantity)

    // Only close modal and show success message if user is authenticated
    showSnackbar('Product added to cart!', 'success')
    onClose()
  }

  // const handleAddToCart = () => {
  //   // Create a product object with quantity for cart
  //   const productWithQuantity = {
  //     ...product,
  //     quantity: quantity
  //   }

  //   onAddToCart(productWithQuantity)
  //   onClose()
  // }

  const calculateDiscount = () => {
    if (product.mrp && product.price < product.mrp) {
      return Math.round(((product.mrp - product.price) / product.mrp) * 100)
    }

    return 0
  }

  if (!product) return null

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='md'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '16px',
          maxHeight: '90vh',
          width: '90vw',
          maxWidth: '800px'
        }
      }}
    >
      {/* Close Button */}
      <Box display='flex' justifyContent='flex-end' p={1}>
        <IconButton onClick={onClose} color='error'>
          <i className='ri-close-line' />
        </IconButton>
      </Box>

      <DialogContent sx={{ padding: '0 24px 16px 24px' }}>
        <Grid container spacing={3}>
          {/* Product Image */}
          <Grid item xs={12} md={5}>
            <Box position='relative'>
              {calculateDiscount() > 0 && (
                <Chip
                  label={`${calculateDiscount()}% OFF`}
                  color='error'
                  size='small'
                  sx={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    zIndex: 1,
                    fontWeight: 600
                  }}
                />
              )}
              <Box
                component='img'
                src={product.image || '/asset/product/product-sample.jpg'}
                alt={product.name}
                sx={{
                  width: '100%',
                  height: '350px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  border: '1px solid #e0e0e0'
                }}
              />
            </Box>
          </Grid>

          {/* Product Details */}
          <Grid item xs={12} md={7} className='pl-3'>
            <Box height='100%' display='flex' flexDirection='column' justifyContent='space-between'>
              {/* Basic Info */}
              <Box>
                <Typography variant='h4' fontWeight={600} gutterBottom>
                  {product.name}
                </Typography>

                <Box display='flex' alignItems='center' gap={1} mb={2}>
                  <Chip label={product.category} variant='outlined' size='small' color='primary' />
                  {product.brand && <Chip label={product.brand} variant='outlined' size='small' />}
                </Box>

                {/* Product Rating & Reviews System */}
                <Box mb={3}>
                  <ProductRating productId={product.id} productName={product.name} compact={true} />
                </Box>

                {/* Price */}
                <Box display='flex' alignItems='center' gap={2} mb={2}>
                  <Typography variant='h5' color='primary' fontWeight={600}>
                    ${product.price}
                  </Typography>
                  {product.mrp && product.mrp > product.price && (
                    <Typography
                      variant='h6'
                      sx={{
                        textDecoration: 'line-through',
                        color: 'text.disabled'
                      }}
                    >
                      ${product.mrp}
                    </Typography>
                  )}
                </Box>

                {/* Stock Status */}
                {/* <Box mb={2}>
                  {product.stock_quantity > 0 ? (
                    <Chip
                      label={`${product.stock_quantity} in stock`}
                      color='success'
                      variant='outlined'
                      size='small'
                    />
                  ) : (
                    <Chip label='Out of stock' color='error' variant='outlined' size='small' />
                  )}
                </Box> */}
                <Box mb={2}>
                  {product.stock_quantity > 0 ? (
                    ''
                  ) : (
                    <Chip label='Out of stock' color='error' variant='outlined' size='small' />
                  )}
                </Box>

                {/* Short Description */}
                {product.short && (
                  <Typography variant='body1' color='text.secondary' mb={2}>
                    {product.short}
                  </Typography>
                )}

                <Divider sx={{ my: 2 }} />

                {/* Product Details */}
                {product.desc && (
                  <Box mb={2}>
                    <Typography variant='h6' fontWeight={600} gutterBottom>
                      Description
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {product.desc}
                    </Typography>
                  </Box>
                )}

                {/* SKU */}
                {product.sku && (
                  <Typography variant='caption' color='text.secondary'>
                    SKU: {product.sku}
                  </Typography>
                )}
              </Box>

              {/* Quantity and Add to Cart */}
              {product.stock_quantity > 0 && (
                <Box mt={3}>
                  <Box display='flex' alignItems='center' gap={2} mb={2}>
                    <Typography variant='body1' fontWeight={500}>
                      Quantity:
                    </Typography>
                    <Box display='flex' alignItems='center' border='1px solid #e0e0e0' borderRadius='8px'>
                      <IconButton size='small' onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1}>
                        <i className='ri-subtract-line' />
                      </IconButton>
                      <Typography
                        sx={{
                          minWidth: '40px',
                          textAlign: 'center',
                          padding: '8px'
                        }}
                      >
                        {quantity}
                      </Typography>
                      <IconButton
                        size='small'
                        onClick={() => handleQuantityChange(1)}
                        disabled={quantity >= (product.stock_quantity || 999)}
                      >
                        <i className='ri-add-line' />
                      </IconButton>
                    </Box>
                  </Box>
                </Box>
              )}
            </Box>
          </Grid>
          <Grid item xs={12}>
            {/* Product Rating & Reviews System */}
            <Box mb={3}>
              <ProductRating
                productId={product.id}
                productName={product.name}
                showTitle={true}
                allowRating={true}
                showIndividualRatings={true}
                compact={false}
                maxRatingsToShow={3}
              />
            </Box>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ padding: '16px 24px 24px 24px' }}>
        <Button variant='outlined' onClick={onClose} sx={{ borderRadius: '8px' }}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleAddToCart}
          disabled={product.stock_quantity <= 0}
          sx={{
            borderRadius: '8px',
            minWidth: '140px'
          }}
          startIcon={<i className='ri-shopping-cart-2-line' />}
        >
          Add to Cart
        </Button>
      </DialogActions>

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
    </Dialog>
  )
}

export default ProductDetailsModal
