import React from 'react'

import { Box, Typography, Button, Card, CardContent, CardMedia, Grid } from '@mui/material'

export default function StoreProducts({ storeName, rating, reviewCount, distance, deliveryInfo, products }) {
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

      {/* Product Grid */}
      <Grid container spacing={2}>
        {products.map(product => (
          <Grid item xs={12} sm={6} md={3} lg={2} key={product.id}>
            <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
              <CardMedia
                component='img'
                image={product.image || '/asset/product/product-sample.jpg'}
                alt={product.name}
                sx={{ height: 140, objectFit: 'contain', p: 1 }}
              />
              <CardContent sx={{ textAlign: 'center', p: 2 }}>
                <Typography variant='body2' fontWeight='bold'>
                  {product.name}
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
                    <i className='ri-star-fill' style={{ color: '#fbbf24' }} /> {product.rating} ({product.reviews}+)
                  </Typography>
                )}

                <Button variant='contained' size='small' sx={{ mt: 1, borderRadius: 5, textTransform: 'none' }}>
                  Add
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
