'use client'

import React, { useState } from 'react'

import {
  Drawer,
  IconButton,
  Typography,
  Button,
  Snackbar,
  Alert,
  Pagination,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  Box
} from '@mui/material'

import ProductCardGrid from '@/components/card-statistics/ProductCardGrid'
import ProductCardList from '@/components/card-statistics/ProductCardList'

export default function ShopPage() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [view, setView] = useState('grid')
  const [page, setPage] = useState(1)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [cart, setCart] = useState([])

  const products = [
    {
      id: 1,
      name: 'Product 1',
      price: '45.99',
      originalPrice: '55.99',
      description: 'A short product description goes here.',
      image: '/images/product1.jpg',
      rating: 4.5,
      reviewCount: 124,
      offer: '20% OFF'
    },
    {
      id: 2,
      name: 'Product 2',
      price: '78.50',
      description: 'A short product description goes here.',
      image: '/images/product2.jpg',
      rating: 3.8,
      reviewCount: 89
    },
    {
      id: 3,
      name: 'Product 3',
      price: '32.75',
      originalPrice: '42.75',
      description: 'A short product description goes here.',
      image: '/images/product3.jpg',
      rating: 4.8,
      reviewCount: 245,
      offer: 'BEST SELLER'
    },
    {
      id: 4,
      name: 'Product 4',
      price: '91.20',
      description: 'A short product description goes here.',
      image: '/images/product4.jpg',
      rating: 4.2,
      reviewCount: 67
    },
    {
      id: 5,
      name: 'Product 5',
      price: '56.80',
      originalPrice: '72.80',
      description: 'A short product description goes here.',
      image: '/images/product1.jpg',
      rating: 4.6,
      reviewCount: 156,
      offer: '25% OFF'
    },
    {
      id: 6,
      name: 'Product 6',
      price: '23.45',
      description: 'A short product description goes here.',
      image: '/images/product2.jpg',
      rating: 3.9,
      reviewCount: 34
    },
    {
      id: 7,
      name: 'Product 7',
      price: '67.30',
      description: 'A short product description goes here.',
      image: '/images/product3.jpg',
      rating: 4.7,
      reviewCount: 198
    },
    {
      id: 8,
      name: 'Product 8',
      price: '89.95',
      originalPrice: '109.95',
      description: 'A short product description goes here.',
      image: '/images/product4.jpg',
      rating: 4.3,
      reviewCount: 78,
      offer: 'LIMITED TIME'
    },
    {
      id: 9,
      name: 'Product 9',
      price: '41.60',
      description: 'A short product description goes here.',
      image: '/images/product1.jpg',
      rating: 4.1,
      reviewCount: 112
    },
    {
      id: 10,
      name: 'Product 10',
      price: '73.25',
      description: 'A short product description goes here.',
      image: '/images/product2.jpg',
      rating: 4.4,
      reviewCount: 167
    },
    {
      id: 11,
      name: 'Product 11',
      price: '55.40',
      originalPrice: '65.40',
      description: 'A short product description goes here.',
      image: '/images/product3.jpg',
      rating: 4.9,
      reviewCount: 289,
      offer: 'HOT DEAL'
    },
    {
      id: 12,
      name: 'Product 12',
      price: '82.15',
      description: 'A short product description goes here.',
      image: '/images/product4.jpg',
      rating: 4.0,
      reviewCount: 95
    }
  ]

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen)
  const handleViewChange = (_, nextView) => nextView && setView(nextView)

  const handleAddToCart = product => {
    setCart([...cart, product])
    setSnackbarOpen(true)
  }

  // Helper function to render star ratings
  const renderStars = (rating, reviewCount) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push('★')
      } else if (i === fullStars && hasHalfStar) {
        stars.push('☆')
      } else {
        stars.push('☆')
      }
    }

    return (
      <Box className='flex items-center gap-1'>
        <Typography component='span' sx={{ color: '#ffc107', fontSize: '14px' }}>
          {stars.join('')}
        </Typography>
        <Typography variant='caption' color='text.secondary'>
          ({reviewCount})
        </Typography>
      </Box>
    )
  }

  const SidebarContent = (
    <Box className='w-64 p-5 bg-gray-50 h-full'>
      <section>
        <Typography variant='h6' fontWeight={600} gutterBottom>
          Categories
        </Typography>
        <ul className='space-y-2 text-gray-700 text-sm'>
          <li className='hover:text-blue-600 cursor-pointer'>Mobile Accessories</li>
          <li className='hover:text-blue-600 cursor-pointer'>Laptops</li>
          <li className='hover:text-blue-600 cursor-pointer'>Smart Watches</li>
          <li className='hover:text-blue-600 cursor-pointer'>Storage</li>
        </ul>
      </section>
      <Divider sx={{ my: 3 }} />
      <section>
        <Typography variant='h6' fontWeight={600} gutterBottom>
          Filter by Rating
        </Typography>
        <ul className='space-y-1 text-sm'>
          <li>★★★★★</li>
          <li>★★★★☆</li>
          <li>★★★☆☆</li>
        </ul>
      </section>
    </Box>
  )

  return (
    <div className='flex'>
      {/* Mobile Sidebar */}
      <IconButton onClick={handleDrawerToggle} className='lg:hidden m-4'>
        ☰
      </IconButton>

      <Drawer anchor='left' open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }}>
        {SidebarContent}
      </Drawer>

      {/* Desktop Sidebar */}
      <div className='hidden lg:block border-r border-gray-200'>{SidebarContent}</div>

      {/* Main Content */}
      <div className='flex-1 p-6 space-y-6'>
        {/* View Toggle */}
        <div className='flex justify-between items-center'>
          <Typography variant='h5' fontWeight={600}>
            Shop Products
          </Typography>
          <ToggleButtonGroup value={view} exclusive onChange={handleViewChange} size='small'>
            <ToggleButton value='grid'>
              <i className='ri-layout-grid-fill' />
            </ToggleButton>
            <ToggleButton value='list'>
              <i className='ri-list-check' />
            </ToggleButton>
          </ToggleButtonGroup>
        </div>

        {/* Products */}
        <div
          className={
            view === 'grid' ? 'grid md:grid-cols-3 sm:grid-cols-2 xl:grid-cols-3 gap-6' : 'flex flex-col gap-4'
          }
        >
          {products
            .slice((page - 1) * 6, page * 6)
            .map(product =>
              view === 'grid' ? (
                <ProductCardGrid
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  renderStars={renderStars}
                />
              ) : (
                <ProductCardList
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  renderStars={renderStars}
                />
              )
            )}
        </div>

        {/* Pagination */}
        <div className='flex justify-center pt-4'>
          <Pagination
            count={Math.ceil(products.length / 6)}
            page={page}
            onChange={(_, value) => setPage(value)}
            color='primary'
          />
        </div>
      </div>

      {/* Snackbar */}
      <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={() => setSnackbarOpen(false)}>
        <Alert severity='success' onClose={() => setSnackbarOpen(false)} sx={{ width: '100%' }}>
          Product added to cart!
        </Alert>
      </Snackbar>
    </div>
  )
}
