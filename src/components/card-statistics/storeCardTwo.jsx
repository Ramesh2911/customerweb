import React from 'react'

import Link from 'next/link'

import { Box, Typography, Button, Card, CardContent, CardMedia, Grid, Snackbar, Alert } from '@mui/material'

import SliderOne from '@/components/slider/sliderOne'
import ProductSlider from '@/components/slider/productSlider'
import { useCart } from '@/hooks/useCart'

export default function StoreProducts({
  storeName,
  rating,
  reviewCount,
  distance,
  deliveryInfo,
  products,
  vendorId,
  title
}) {
  const { updateCartCount } = useCart()
  const [snackbar, setSnackbar] = React.useState({ open: false, message: '', severity: 'success' })
  const [userId, setUserId] = React.useState('')

  // Helper function to show snackbar messages
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity })
  }

  React.useEffect(() => {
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

  // Mimic ShopSection updateCart logic with authentication check
  const updateCart = async product => {
    // Check token data for authentication
    const tokenData = JSON.parse(localStorage.getItem('tokenData') || 'null')

    if (!tokenData || !tokenData.userLoggedIn) {
      showSnackbar('Please sign in to add items to your cart', 'warning')

      return
    }

    try {
      // Find parent_id for the product's category (if available)
      const parentCategoryId = product.parent_id || null

      const payload = {
        user_id: userId,
        product_id: product.id,
        parent_categor_id: product.category,
        product_name: product.name,
        sku: product.sku || '',
        quantity: 1,
        unit_price: product.price || product.sale_price || product.mrp_price,
        total_price: product.price || product.sale_price || product.mrp_price,
        tax_amount: 0,
        total_amount: product.price || product.sale_price || product.mrp_price,
        vendor_id: vendorId
      }

      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      if (result.status === 200) {
        showSnackbar('Product added to cart successfully!', 'success')

        // Update cart count in navbar
        updateCartCount()
        console.log('Product added to cart successfully:', result)
      } else {
        showSnackbar('Failed to add product to cart', 'error')
        console.error('Failed to add product to cart:', result)
      }
    } catch (error) {
      showSnackbar('Error adding product to cart', 'error')
      console.error('Error updating cart:', error)
    }
  }

  // Debug logging
  console.log('StoreProducts - Vendor:', storeName, 'Products count:', products?.length)
  console.log('Products data:', products)

  // Ensure products is an array and has data
  const validProducts = Array.isArray(products) ? products : []

  if (validProducts.length === 0) {
    console.warn('No products found for vendor:', storeName)
  }

  // Create a URL-safe store slug with encoded vendor ID
  const storeName_slug = (title || storeName || 'store')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')

  // Use URL-safe Base64 encoding to prevent URL issues
  const vendorIdToEncode = vendorId || storeName || 'default'
  const encodedVendorId = btoa(vendorIdToEncode).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') // Remove padding
  const storeSlug = `${storeName_slug}-${encodedVendorId}`

  // Function to limit words in product name
  const limitWords = (text, maxWords = 6) => {
    if (!text) return ''
    const words = text.split(' ')

    if (words.length <= maxWords) return text

    return words.slice(0, maxWords).join(' ') + '...'
  }

  return (
    <Box sx={{ p: 3, fontFamily: 'sans-serif' }}>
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
      {/* Store Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant='h6' fontWeight='bold'>
          {storeName}
        </Typography>
        <Box sx={{ fontWeight: '600', color: '#111' }} className='flex flex-wrap justify-start mt-1'>
          <Typography variant='body2' sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <i className='ri-star-fill text-sm' style={{ color: '#fbbf24' }} /> {rating} ({reviewCount})
          </Typography>
          <Typography variant='body2' className='mr-2'>
            • {distance} • 39 min
          </Typography>
          <Typography variant='body2' color='green' className='mr-2'>
            • {deliveryInfo}
          </Typography>
        </Box>
      </Box>
      {/* Product Slider */}
      <Box sx={{ mb: 2 }}>
        {validProducts.length > 0 ? (
          <ProductSlider>
            {validProducts.map((product, index) => (
              <Box key={`${product.id}-${index}`} sx={{ px: 2 }}>
                <Card
                  sx={{
                    //maxWidth: { xs: 180, sm: 220 },
                    minWidth: 200,
                    borderRadius: 2,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    overflow: 'hidden',
                    position: 'relative',
                    transition: 'transform 0.2s ease',
                    '&:hover': { transform: 'translateY(-4px)' }
                  }}
                >
                  {/* Promo Badge */}
                  {product.tag && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        backgroundColor: '#FF6F00',
                        color: '#fff',
                        fontSize: '0.7rem',
                        px: 1,
                        py: 0.2,
                        borderRadius: '4px'
                      }}
                    >
                      {product.tag}
                    </Box>
                  )}

                  {/* Product Image */}
                  <CardMedia
                    component='img'
                    image={product.image || '/asset/product/product-sample.jpg'}
                    alt={product.name}
                    sx={{
                      width: '90%',
                      aspectRatio: '1 / 1',
                      objectFit: 'cover',
                      backgroundColor: '#fafafa',
                      transition: 'transform 0.3s ease',
                      '&:hover': { transform: 'scale(1.05)' }
                    }}
                    className='rounded-lg mx-auto '
                  />

                  <CardContent sx={{ p: 2 }}>
                    {/* Product Name */}
                    <Typography
                      variant='h6'
                      fontWeight={600}
                      sx={{
                        //height: '40px',
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical'
                      }}
                    >
                      {limitWords(product.name, 5)}
                    </Typography>

                    {/* Short Description */}
                    {product.short_description && (
                      <Typography
                        variant='caption'
                        color='text.secondary'
                        sx={{
                          mt: '8px',
                          overflow: 'hidden',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          fontSize: '0.75rem',
                          lineHeight: 1.2
                        }}
                      >
                        {product.short_description}
                      </Typography>
                    )}

                    {/* Rating */}
                    {product.rating && (
                      <Typography variant='caption' sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                        <i className='ri-star-fill' style={{ color: '#fbbf24', marginRight: 4 }} />
                        {product.rating} ({product.reviews}+)
                      </Typography>
                    )}

                    {/* Pricing */}
                    <Box sx={{ mt: 0.5 }}>
                      {product.mrp_price && product.sale_price ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography
                            variant='body1'
                            sx={{
                              fontWeight: 'bold',
                              color: '#D32F2F'
                            }}
                          >
                            €{product.sale_price}
                          </Typography>
                          <Typography
                            variant='caption'
                            sx={{
                              textDecoration: 'line-through',
                              color: 'text.secondary'
                            }}
                          >
                            €{product.mrp_price}
                          </Typography>
                          {/* Discount percentage */}
                          {(() => {
                            const discount = Math.round(
                              ((parseFloat(product.mrp_price) - parseFloat(product.sale_price)) /
                                parseFloat(product.mrp_price)) *
                                100
                            )

                            return discount > 0 ? (
                              <Typography
                                variant='caption'
                                sx={{
                                  backgroundColor: '#4CAF50',
                                  color: 'white',
                                  px: 0.5,
                                  py: 0.25,
                                  borderRadius: '4px',
                                  fontSize: '0.65rem',
                                  fontWeight: 600
                                }}
                              >
                                -{discount}%
                              </Typography>
                            ) : null
                          })()}
                        </Box>
                      ) : product.sale_price ? (
                        <Typography
                          variant='body1'
                          sx={{
                            fontWeight: 'bold',
                            color: '#D32F2F'
                          }}
                        >
                          €{product.sale_price}
                        </Typography>
                      ) : product.mrp_price ? (
                        <Typography
                          variant='body1'
                          sx={{
                            fontWeight: 'bold',
                            color: '#D32F2F'
                          }}
                        >
                          €{product.mrp_price}
                        </Typography>
                      ) : (
                        product.price && (
                          <Typography
                            variant='body1'
                            sx={{
                              fontWeight: 'bold',
                              color: '#D32F2F'
                            }}
                          >
                            €{product.price}
                          </Typography>
                        )
                      )}
                    </Box>

                    {/* CTA Button */}
                    <Button
                      size='small'
                      fullWidth
                      sx={{
                        mt: 1,
                        textTransform: 'none',
                        color: '#fff',
                        borderRadius: '50px',
                        fontWeight: 600,
                        '&:hover': {
                          boxShadow: '0 3px 8px rgba(0,0,0,0.15)'
                        }
                      }}
                      className='bg-gradient-to-tr from-deligo-600 to-deligo-800 rounded-lg shadow-md transition-all duration-300 hover:bg-gradient-to-bl hover:from-deligo-800 hover:to-deligo-600'
                      onClick={() => updateCart(product)}
                    >
                      <i className='ri-shopping-cart-line' style={{ marginRight: 6 }} /> Add to Cart
                    </Button>
                  </CardContent>
                </Card>
              </Box>
            ))}
          </ProductSlider>
        ) : (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant='body2' color='text.secondary'>
              No products available
            </Typography>
          </Box>
        )}
      </Box>
      {/* View All Products Button */}
      <Box sx={{ textAlign: 'right', mt: 2 }}>
        <Link href={`/store/${storeSlug}`} target='_blank' style={{ textDecoration: 'none' }}>
          <Button variant='text' sx={{ color: 'primary.main', textTransform: 'none' }}>
            View All Products
          </Button>
        </Link>
      </Box>
    </Box>
  )
}
