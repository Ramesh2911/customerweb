'use client'

import React, { useState, useEffect, useCallback } from 'react'

import axios from 'axios'

import { Box, Typography, Paper, Divider, Grid, Card, CardContent, CardMedia, Button, IconButton } from '@mui/material'

import PageController from '@/components/controller/PageController'
import Loader from '@/components/loader'

// Wishlist item component
const WishlistItem = ({ item, onRemove }) => {
  return (
    <Card className='mb-4'>
      <CardContent>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <CardMedia
              component='img'
              height='120'
              image={item.image || '/asset/product/product-sample.jpg'}
              alt={item.name}
              sx={{ borderRadius: 1 }}
            />
          </Grid>
          <Grid item xs={12} sm={7}>
            <Typography variant='h6' className='mb-2'>
              {item.name || 'Product Name'}
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-2'>
              {item.description || 'Product description'}
            </Typography>
            <Typography variant='h6' color='primary' className='font-semibold'>
              ${item.price || '0.00'}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={2}>
            <Box className='flex flex-col gap-2 h-full justify-center'>
              <Button variant='contained' size='small' className='bg-deligo-600 hover:bg-deligo-700' fullWidth>
                Add to Cart
              </Button>
              <IconButton onClick={() => onRemove(item.id)} color='error' size='small' className='mx-auto'>
                <i className='ri-delete-bin-line' />
              </IconButton>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

// Main wishlist view component
const WishlistView = ({ userData, wishlistItems, loading, onRefresh, onRemoveItem }) => {
  return (
    <Paper sx={{ padding: 4, marginTop: 2 }}>
      <Typography variant='h4' className='font-semibold text-deligo-600 mb-4'>
        My Wishlist
      </Typography>
      <Divider sx={{ marginY: 2 }} />

      {loading ? (
        <Box className='flex justify-center items-center min-h-[200px]'>
          <Loader />
        </Box>
      ) : wishlistItems.length > 0 ? (
        <Box>
          <Typography variant='body1' color='text.secondary' className='mb-4'>
            {wishlistItems.length} item{wishlistItems.length !== 1 ? 's' : ''} in your wishlist
          </Typography>
          {wishlistItems.map(item => (
            <WishlistItem key={item.id} item={item} onRemove={onRemoveItem} />
          ))}
        </Box>
      ) : (
        <Box className='text-center py-8'>
          <i className='ri-heart-line text-6xl text-gray-300 mb-4' style={{ display: 'block' }} />
          <Typography variant='h6' color='text.secondary' className='mb-2'>
            Your wishlist is empty
          </Typography>
          <Typography variant='body2' color='text.secondary' className='mb-4'>
            Browse products and add them to your wishlist to save for later!
          </Typography>
          <Button variant='contained' href='/' className='bg-deligo-600 hover:bg-deligo-700'>
            Start Shopping
          </Button>
        </Box>
      )}
    </Paper>
  )
}

// Custom Guest View for Wishlist page
const WishlistGuestView = () => (
  <Box className='text-center py-8'>
    <Typography variant='h4' className='mb-4'>
      Your Wishlist
    </Typography>
    <Typography variant='body1' color='text.secondary' className='mb-6'>
      Sign in to save your favorite products and access them from any device.
    </Typography>
  </Box>
)

// Main content component that handles the authenticated user logic
const WishlistContent = ({ userData, userId, isLoggedIn }) => {
  const [wishlistItems, setWishlistItems] = useState([])
  const [loading, setLoading] = useState(false)

  // Fetch wishlist items function
  const fetchWishlistItems = useCallback(async userIdParam => {
    if (!userIdParam) return

    try {
      setLoading(true)

      const response = await axios.get(`/api/wishlist/user-wishlist?userId=${userIdParam}`)

      if (response.data && response.data.success) {
        setWishlistItems(response.data.data || [])
      } else {
        setWishlistItems([])
      }
    } catch (error) {
      console.error('Error fetching wishlist items:', error)
      setWishlistItems([])
    } finally {
      setLoading(false)
    }
  }, [])

  // Remove item from wishlist
  const removeFromWishlist = useCallback(
    async itemId => {
      try {
        const response = await axios.post('/api/wishlist/remove-item', {
          userId: userId,
          productId: itemId
        })

        if (response.data && response.data.success) {
          // Refresh wishlist items
          fetchWishlistItems(userId)
        }
      } catch (error) {
        console.error('Error removing item from wishlist:', error)
      }
    },
    [userId, fetchWishlistItems]
  )

  // Fetch wishlist items when userId changes
  useEffect(() => {
    if (userId && isLoggedIn) {
      fetchWishlistItems(userId)
    }
  }, [userId, isLoggedIn, fetchWishlistItems])

  return (
    <WishlistView
      userData={userData}
      wishlistItems={wishlistItems}
      loading={loading}
      onRefresh={() => fetchWishlistItems(userId)}
      onRemoveItem={removeFromWishlist}
    />
  )
}

const WishlistController = () => {
  return (
    <PageController
      requireAuth={true}
      guestView={WishlistGuestView}
      guestRedirectMessage='Please sign in to save and manage your favorite products'
      pageName='Wishlist'
    >
      {props => <WishlistContent {...props} />}
    </PageController>
  )
}

export default WishlistController
