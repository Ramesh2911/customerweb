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
  Paper,
  useMediaQuery,
  useTheme
} from '@mui/material'

import ProductCardGrid from '@/components/card-statistics/ProductCardGrid'
import ProductCardList from '@/components/card-statistics/ProductCardList'
import ProductDetailsModal from '@/components/card-statistics/ProductDetailsModal'

// Hook Imports
import { useCart } from '@/hooks/useCart'
import VendorRating from '@/components/rating/VendorRating'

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

  // Responsive hooks
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'))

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

  //Check if product data exists and has content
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

  // Calculate items per page based on screen size
  const getItemsPerPage = () => {
    if (isSmallMobile) return 10
    if (isMobile) return 10

    return view === 'grid' ? 9 : 6
  }

  const itemsPerPage = getItemsPerPage()

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen)
  const handleViewChange = (_, nextView) => nextView && setView(nextView)

  // Function to update cart in the database
  const updateCart = async product => {
    try {
      // Find parent_id for the product's category
      const categoryObj = categories.find(cat => cat.name === product.category)
      const parentCategoryId = categoryObj ? categoryObj.parent_id : null

      // Get quantity from product (for modal) or default to 1 (for grid/list)
      const quantity = product.quantity || 1
      const totalPrice = product.price * quantity

      // Prepare payload for API
      const payload = {
        user_id: userId,
        product_id: product.id,
        parent_categor_id: parentCategoryId,
        product_name: product.name,
        sku: product.sku || '',
        quantity: quantity,
        unit_price: product.price,
        total_price: totalPrice,
        tax_amount: 0,
        total_amount: totalPrice,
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
    <Paper className='w-full md:w-64 p-4 md:p-5 h-full bg-slate-50 dark:bg-violet-950 dark:bg-opacity-10'>
      <section>
        <Typography variant='h5' fontWeight={600} gutterBottom className='dark:text-white text-gray-950'>
          Filter Categories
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
                onClick={() => {
                  setSelectedCategory(category.id === 'all' ? 'all' : category.name)
                  if (isMobile) setMobileOpen(false) // Close drawer on mobile after selection
                }}
              >
                {category.name}
                {category.id !== 'all' && productsData[category.name] && (
                  <span className='text-deligo-950 dark:text-gray-200 ml-2'>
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
    <Paper className='flex flex-col md:flex-row p-2'>
      {/* Mobile Sidebar Toggle */}
      <Box className='flex md:hidden items-center justify-between p-2'>
        <Box>
          <IconButton onClick={handleDrawerToggle} className='md:hidden inline-block'>
            <i className='ri-function-add-line bg-deligo-600' />
          </IconButton>
          <Typography variant='h6' className='md:hidden inline-block'>
            Categories
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={view}
          exclusive
          onChange={handleViewChange}
          size='small'
          className='hidden'
          sx={{
            display: {
              xs: 'none', // hidden on extra small screens (0px and up)
              sm: 'flex' // visible on small screens (585px and up)
            }
          }}
        >
          <ToggleButton value='grid'>
            <i className='ri-layout-grid-fill' />
          </ToggleButton>
          <ToggleButton value='list'>
            <i className='ri-list-check' />
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Drawer
        anchor='left'
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 280
          }
        }}
      >
        {SidebarContent}
      </Drawer>

      {/* Desktop Sidebar */}
      <Box className='hidden md:block border-r border-gray-200 dark:border-gray-500'>{SidebarContent}</Box>

      {/* Main Content */}
      <Box className='flex-1 py-4 md:p-6 space-y-4 md:space-y-6'>
        {/* Header */}
        <Box>
          <Box>
            <Typography variant='h4' fontWeight={600} className='mb-2 text-xl md:text-3xl'>
              {vendorName || 'Shop Products'}
            </Typography>

            <Box sx={{ width: '100%', mb: 1, maxWidth: 600 }}>
              <VendorRating
                vendorId={vendorId}
                //userId={userId}
                vendorName={vendorName}
                compact={false}
                allowRating={false}
                showIndividualRatings={false}
                maxRatingsToShow={5}
              />
            </Box>
          </Box>
          <Box className='flex flex-col md:flex-row justify-between items-start md:items-center gap-3'>
            <Typography variant='body1' color='text.secondary' className='text-sm md:text-base'>
              {!hasProductData ? (
                'No products available'
              ) : (
                <>
                  Showing {(page - 1) * itemsPerPage + 1}-{Math.min(page * itemsPerPage, products.length)} of{' '}
                  {products.length} results
                  {selectedCategory !== 'all' && ` in ${selectedCategory}`}
                </>
              )}
            </Typography>

            <ToggleButtonGroup
              value={view}
              exclusive
              onChange={handleViewChange}
              size='small'
              className='hidden md:flex'
            >
              <ToggleButton value='grid'>
                <i className='ri-layout-grid-fill' />
              </ToggleButton>
              <ToggleButton value='list'>
                <i className='ri-list-check' />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </Box>

        <Paper className='p-3 md:p-4 shadow-lg rounded-lg m-0'>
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
                  border: '2px dashed #e0e0e0',
                  maxWidth: '90%'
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
              <Box
                sx={{
                  display: view === 'grid' ? 'grid' : 'flex',
                  flexDirection: view === 'list' ? 'column' : undefined,
                  gridTemplateColumns:
                    view === 'grid'
                      ? isSmallMobile
                        ? '1fr'
                        : isMobile
                          ? 'repeat(2, 1fr)'
                          : 'repeat(3, 1fr)'
                      : undefined,
                  gap: 3
                }}
              >
                {products
                  .slice((page - 1) * itemsPerPage, page * itemsPerPage)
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
              </Box>
              {/* Pagination */}
              <Box className='flex justify-center pt-4'>
                <Pagination
                  count={Math.ceil(products.length / itemsPerPage)}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color='primary'
                  size={isSmallMobile ? 'small' : 'medium'}
                />
              </Box>
            </>
          )}
        </Paper>

        <Divider sx={{ my: 4 }} />
        <VendorRating
          vendorId={vendorId}
          //userId={userId}
          vendorName={vendorName}
          compact={false}
          allowRating={false}
          showIndividualRatings={true}
          maxRatingsToShow={10}
        />
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiSnackbarContent-root': {
            boxShadow: 'none',
            padding: 0
          }
        }}
      >
        <Alert
          severity='success'
          onClose={() => setSnackbarOpen(false)}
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
          className='bg-green-600 p-1'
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
