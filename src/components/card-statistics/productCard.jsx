'use client'

import React from 'react'

import { Card, CardContent, CardMedia, Typography, Button } from '@mui/material'
import { styled } from '@mui/material/styles'

// Tailwind + MUI styled wrapper
const StyledCard = styled(Card)(() => ({
  borderRadius: '1rem',
  transition: 'transform 0.2s ease-in-out',
  '&:hover': {
    transform: 'scale(1.02)',
    boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
  }
}))

const ProductCard = ({ product, onAddToCart }) => {
  return (
    <StyledCard className='bg-white'>
      {/* Product Image */}
      <CardMedia component='img' image={product.image} alt={product.title} className='h-56 object-cover' />

      {/* Content */}
      <CardContent>
        <Typography variant='h6' className='font-semibold truncate'>
          {product.title}
        </Typography>
        <Typography variant='body2' color='text.secondary' className='mt-1'>
          {product.category}
        </Typography>
        <Typography variant='h6' color='primary' className='mt-2'>
          ₹{product.price}
        </Typography>

        {/* Add to Cart */}
        <Button
          variant='contained'
          color='primary'
          size='small'
          onClick={() => onAddToCart(product)}
          className='mt-3 w-full'
        >
          Add to Cart
        </Button>
      </CardContent>
    </StyledCard>
  )
}

export default ProductCard
