'use client'

import React, { useState, useEffect } from 'react'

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
import ProductDetailsModal from '@/components/card-statistics/ProductDetailsModal'

// Hook Imports
import { useCart } from '@/hooks/useCart'

export default function ShopSection({ vendorId, vendorName, vendorSlug, productDetails }) {
  console.log('ShopSection received product details:', productDetails)
  const { updateCartCount } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [view, setView] = useState('grid')
  const [page, setPage] = useState(1)
  const [snackbarOpen, setSnackbarOpen] = useState(false)
  const [cart, setCart] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  // Process API data structure
  const apiData = productDetails || {}
  const categories = apiData.categories || []
  const productsData = apiData.productsData || {}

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

  // Check if product data exists and has content
  const hasProductData =
    productDetails &&
    productDetails.productsData &&
    Object.keys(productDetails.productsData).length > 0 &&
    Object.values(productDetails.productsData).some(
      categoryProducts => Array.isArray(categoryProducts) && categoryProducts.length > 0
    )

  // Flatten all products for display
  const getAllProducts = () => {
    if (!hasProductData) return []

    const allProducts = []

    Object.keys(productsData).forEach(categoryName => {
      const categoryProducts = productsData[categoryName] || []

      categoryProducts.forEach(product => {
        allProducts.push({
          id: product.id,
          name: product.name,
          price: product.price || 0,
          mrp: product.mrp || 0,
          originalPrice: product.mrp ? product.mrp.toString() : null,
          description: `${product.category} - ${product.name}`,
          image: product.image || '/asset/product/product-sample.jpg',
          rating: product.rating || 0,
          reviewCount: product.reviews || 0,
          reviews: product.reviews || 0,
          category: product.category,
          sku: product.sku || '',
          brand: product.brand || '',
          stock_quantity: product.stock_quantity || 0,
          short: product.short || '',
          desc: product.desc || '',
          is_active: product.is_active || true,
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
      price: product.price || 0,
      mrp: product.mrp || 0,
      originalPrice: product.mrp ? product.mrp.toString() : null,
      description: `${product.category} - ${product.name}`,
      image: product.image || '/asset/product/product-sample.jpg',
      rating: product.rating || 0,
      reviewCount: product.reviews || 0,
      reviews: product.reviews || 0,
      category: product.category,
      sku: product.sku || '',
      brand: product.brand || '',
      stock_quantity: product.stock_quantity || 0,
      short: product.short || '',
      desc: product.desc || '',
      is_active: product.is_active || true,
      offer:
        product.mrp && product.price < product.mrp
          ? `${Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF`
          : null
    }))
  }

  const products = getFilteredProducts()

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen)
  const handleViewChange = (_, nextView) => nextView && setView(nextView)

  // Function to update cart in the database
  const updateCart = async product => {
    try {
      // Find parent_id for the product's category
      const categoryObj = categories.find(cat => cat.name === product.category)
      const parentCategoryId = categoryObj ? categoryObj.parent_id : null

      // Prepare payload for API
      const payload = {
        user_id: userId,
        product_id: product.id,
        parent_categor_id: parentCategoryId,
        product_name: product.name,
        sku: product.sku || '',
        quantity: 1,
        unit_price: product.price,
        total_price: product.price,
        tax_amount: 0,
        total_amount: product.price,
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

      return result
    } catch (error) {
      console.error('Error updating cart:', error)
      throw error
    }
  }

  // Add to cart handler
  const handleAddToCart = async product => {
    try {
      const result = await updateCart(product)

      if (result.status === 200) {
        setCart([...cart, product])
        setSnackbarOpen(true)

        // Update cart count in navbar
        updateCartCount()
      } else {
        // Optionally show error Snackbar
        setSnackbarOpen(true)
      }
    } catch (error) {
      setSnackbarOpen(true)
    }
  }

  // Modal handlers
  const handleProductClick = product => {
    setSelectedProduct(product)
    setModalOpen(true)
  }

  const handleModalClose = () => {
    setModalOpen(false)
    setSelectedProduct(null)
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
        {!hasProductData ? (
          <Typography variant='body2' color='text.secondary' className='p-3'>
            No categories available
          </Typography>
        ) : (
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
                  <span className='text-deligo-600 dark:text-gray-200 ml-2'>
                    ({productsData[category.name].length})
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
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
              {!hasProductData ? (
                'No products available'
              ) : (
                <>
                  Showing {(page - 1) * 9 + 1}-{Math.min(page * 9, products.length)} of {products.length} results
                  {selectedCategory !== 'all' && ` in ${selectedCategory}`}
                </>
              )}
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
          {/* Show No Products Card if no data */}
          {!hasProductData ? (
            <Box
              display='flex'
              flexDirection='column'
              alignItems='center'
              justifyContent='center'
              minHeight='400px'
              textAlign='center'
            >
              <Paper
                elevation={2}
                sx={{
                  padding: 4,
                  borderRadius: 3,
                  backgroundColor: '#f8f9fa',
                  border: '2px dashed #e0e0e0'
                }}
              >
                <Box mb={2}>
                  <i
                    className='ri-store-3-line'
                    style={{
                      fontSize: '4rem',
                      color: '#9e9e9e'
                    }}
                  />
                </Box>
                <Typography variant='h5' fontWeight={600} color='text.secondary' gutterBottom>
                  No Products Added in the Store
                </Typography>
                <Typography variant='body1' color='text.secondary' sx={{ opacity: 0.7 }}>
                  This store doesn&apos;t have any products yet. Please check back later!
                </Typography>
              </Paper>
            </Box>
          ) : (
            <>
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
                        onProductClick={handleProductClick}
                        renderStars={renderStars}
                      />
                    ) : (
                      <ProductCardList
                        key={product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                        onProductClick={handleProductClick}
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
            </>
          )}
        </Paper>
      </div>

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          severity='success'
          onClose={() => setSnackbarOpen(false)}
          sx={{ width: '100%', backgroundColor: '#4caf50', color: '#ffffff' }}
          className='  font-semibold p-1'
        >
          Product added to cart!
        </Alert>
      </Snackbar>

      {/* Product Details Modal */}
      <ProductDetailsModal
        product={selectedProduct}
        open={modalOpen}
        onClose={handleModalClose}
        onAddToCart={handleAddToCart}
        renderStars={renderStars}
      />
    </Paper>
  )
}
