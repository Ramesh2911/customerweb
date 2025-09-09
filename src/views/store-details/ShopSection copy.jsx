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
  Box,
  Paper
} from '@mui/material'

import ProductCardGrid from '@/components/card-statistics/ProductCardGrid'
import ProductCardList from '@/components/card-statistics/ProductCardList'

export default function ShopPage({ vendorId, vendorName, vendorSlug, productDetails }) {
  console.log('product', vendorId)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [view, setView] = useState('grid')
  const [page, setPage] = useState(1)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [cart, setCart] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')

  console.log('product', productDetails)

  // Process API data structure
  const apiData = productDetails || {}
  const categories = apiData.categories || []
  const productsData = apiData.productsData || {}

  // Flatten all products for display
  const getAllProducts = () => {
    const allProducts = []

    Object.keys(productsData).forEach(categoryName => {
      const categoryProducts = productsData[categoryName] || []

      categoryProducts.forEach(product => {
        allProducts.push({
          id: product.id,
          name: product.name,
          price: product.price?.toString() || '0',
          originalPrice: product.mrp ? product.mrp.toString() : null,
          description: `${product.category} - ${product.name}`,
          image: product.image || '/asset/product/product-sample.jpg',
          rating: product.rating || 0,
          reviewCount: product.reviews || 0,
          category: product.category,
          offer:
            product.mrp && product.price < product.mrp
              ? `${Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF`
              : null
        })
      })
    })

    return allProducts
  }

  // Get filtered products based on selected category
  const getFilteredProducts = () => {
    if (selectedCategory === 'all') {
      return getAllProducts()
    }

    const categoryProducts = productsData[selectedCategory] || []

    return categoryProducts.map(product => ({
      id: product.id,
      name: product.name,
      price: product.price?.toString() || '0',
      originalPrice: product.mrp ? product.mrp.toString() : null,
      description: `${product.category} - ${product.name}`,
      image: product.image || '/asset/product/product-sample.jpg',
      rating: product.rating || 0,
      reviewCount: product.reviews || 0,
      category: product.category,
      offer:
        product.mrp && product.price < product.mrp
          ? `${Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF`
          : null
    }))
  }

  const products = getFilteredProducts()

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
    <Paper className='w-64 p-5 h-full bg-slate-50 dark:bg-violet-950 dark:bg-opacity-10'>
      <section>
        <Typography variant='h5' fontWeight={600} gutterBottom className='dark:text-white text-gray-950'>
          Categories
        </Typography>
        <Divider sx={{ mt: 1, mb: 1 }} />
        <ul className='text-sm list-none'>
          {categories.map((category, index) => (
            <li
              key={category.id || index}
              className={`text-gray-950 dark:text-white font-semibold rounded-md cursor-pointer p-3 border-b transition-colors ${
                selectedCategory === category.id || selectedCategory === category.name
                  ? 'bg-gradient-to-t from-deligo-500 to-deligo-700 text-white border-blue-200'
                  : ''
              }`}
              onClick={() => setSelectedCategory(category.id === 'all' ? 'all' : category.name)}
            >
              {category.name}
              {category.id !== 'all' && productsData[category.name] && (
                <span className='text-deligo-600 dark:text-gray-200 ml-2'>({productsData[category.name].length})</span>
              )}
            </li>
          ))}
        </ul>
      </section>
      {/* <Divider sx={{ my: 3 }} /> */}
      {/* <section>
        <Typography variant='h6' fontWeight={600} gutterBottom>
          Filter by Rating
        </Typography>
        <ul className='space-y-1 text-sm style-none'>
          <li className={`font-semibold rounded-md cursor-pointer p-2 border-b `}>★★★★★</li>
          <li className={`font-semibold rounded-md cursor-pointer p-2 border-b `}>★★★★☆</li>
          <li className={`font-semibold rounded-md cursor-pointer p-2 border-b `}>★★★☆☆</li>
        </ul>
      </section> */}
    </Paper>
  )

  return (
    <Paper className='flex p-2'>
      {/* Mobile Sidebar */}
      <IconButton onClick={handleDrawerToggle} className='lg:hidden m-4'>
        ☰
      </IconButton>

      <Drawer anchor='left' open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }}>
        {SidebarContent}
      </Drawer>

      {/* Desktop Sidebar */}
      <div className='hidden lg:block border-r border-gray-200 dark:border-gray-500'>{SidebarContent}</div>

      {/* Main Content */}
      <div className='flex-1 p-6 space-y-6'>
        {/* View Toggle */}
        <div className='flex justify-between items-center'>
          <div>
            <Typography variant='h4' fontWeight={600} className='mb-2'>
              {vendorName || 'Shop Products'}
            </Typography>
            <Typography variant='body1' color='text.secondary'>
              Showing {(page - 1) * 9 + 1}-{Math.min(page * 9, products.length)} of {products.length} results
              {selectedCategory !== 'all' && ` in ${selectedCategory}`}
            </Typography>
          </div>
          <ToggleButtonGroup value={view} exclusive onChange={handleViewChange} size='small'>
            <ToggleButton value='grid'>
              <i className='ri-layout-grid-fill' />
            </ToggleButton>
            <ToggleButton value='list'>
              <i className='ri-list-check' />
            </ToggleButton>
          </ToggleButtonGroup>
        </div>

        <Paper className='p-4 shadow-lg rounded-lg m-0 '>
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
        </Paper>
      </div>

      {/* Snackbar */}
      <Snackbar open={snackbarOpen} autoHideDuration={3000} onClose={() => setSnackbarOpen(false)}>
        <Alert severity='success' onClose={() => setSnackbarOpen(false)} sx={{ width: '100%' }}>
          Product added to cart!
        </Alert>
      </Snackbar>
    </Paper>
  )
}
