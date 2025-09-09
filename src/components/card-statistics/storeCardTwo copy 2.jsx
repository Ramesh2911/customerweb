import React from 'react'

import Link from 'next/link'

import { Box, Typography, Button, Card, CardContent, CardMedia, Grid } from '@mui/material'

import SliderOne from '@/components/slider/sliderOne'
import ProductSlider from '@/components/slider/productSlider'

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
      {/* Store Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant='h6' fontWeight='bold'>
          {storeName}
        </Typography>
        <Box sx={{ fontWeight: '600', color: '#111' }}>
          <Typography variant='body2' sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <i className='ri-star-fill' style={{ color: '#fbbf24' }} /> {rating} ({reviewCount})
          </Typography>
          <Typography variant='body2'>• {distance} • 39 min</Typography>
          <Typography variant='body2' color='green'>
            {deliveryInfo}
          </Typography>
        </Box>
      </Box>
      {/* Product Slider */}
      <Box sx={{ mb: 2 }}>
        {validProducts.length > 0 ? (
          <ProductSlider>
            {validProducts.map((product, index) => (
              <Box key={`${product.id}-${index}`} sx={{ px: 1 }}>
                <Card sx={{ mx: 1, maxWidth: '200px' }} className='p-3'>
                  <CardMedia
                    component='img'
                    image={product.image || '/asset/product/product-sample.jpg'}
                    alt={product.name || 'Product'}
                    sx={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      objectFit: 'cover',
                      p: 1,
                      borderRadius: 2,
                      background: '#fafafa'
                    }}
                    height='200'
                  />
                  <CardContent>
                    <Typography
                      variant='body2'
                      fontWeight='semibold'
                      sx={{ minHeight: '40px', overflow: 'hidden' }}
                      className='text-gray-950 dark:text-gray-100 text-sm'
                    >
                      {limitWords(product.name, 3)}
                    </Typography>

                    {product.tag && (
                      <Typography
                        variant='caption'
                        sx={{
                          display: 'inline-block',
                          mt: 1,
                          px: 1,
                          py: 0.3,
                          backgroundColor: '#e6f7e6',
                          color: 'green',
                          borderRadius: 1
                        }}
                      >
                        {product.tag}
                      </Typography>
                    )}

                    {(product.price || product.mrp_price) && (
                      <Box sx={{ mt: 1 }}>
                        {product.price && (
                          <Typography
                            variant='body2'
                            sx={{
                              fontWeight: 'bold',
                              color: '#d32f2f',
                              display: 'inline'
                            }}
                          >
                            ${product.price}
                          </Typography>
                        )}
                        {product.mrp_price && product.price && product.mrp_price > product.price && (
                          <Typography
                            variant='caption'
                            sx={{
                              ml: 1,
                              textDecoration: 'line-through',
                              color: '#757575',
                              display: 'inline'
                            }}
                          >
                            ${product.mrp_price}
                          </Typography>
                        )}
                        {product.mrp_price && product.price && product.mrp_price > product.price && (
                          <Typography
                            variant='caption'
                            sx={{
                              ml: 1,
                              color: '#4caf50',
                              fontWeight: 'bold',
                              display: 'inline'
                            }}
                          >
                            ({Math.round(((product.mrp_price - product.price) / product.mrp_price) * 100)}% OFF)
                          </Typography>
                        )}
                        {product.mrp_price && !product.price && (
                          <Typography
                            variant='body2'
                            sx={{
                              fontWeight: 'bold',
                              color: '#d32f2f'
                            }}
                          >
                            ${product.mrp_price}
                          </Typography>
                        )}
                      </Box>
                    )}

                    {product.rating && (
                      <Typography
                        variant='caption'
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 0.5,
                          mt: 1
                        }}
                      >
                        <i className='ri-star-fill text-sm' style={{ color: '#fbbf24' }} /> {product.rating} (
                        {product.reviews}
                        +) Reviews
                      </Typography>
                    )}

                    <Button
                      size='small'
                      sx={{ mt: 1, textTransform: 'none', width: '100%' }}
                      className='bg-gradient-tr from-deligo-500 to deligo-600 text-white mt-2'
                    >
                      <i className='ri-cart-line mr-2 text-white' /> Add to cart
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
