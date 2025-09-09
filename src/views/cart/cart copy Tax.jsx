'use client'

import React, { useState, useEffect } from 'react'

import { useRouter } from 'next/navigation'

import axios from 'axios'

import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Divider,
  Avatar,
  Tooltip,
  Snackbar,
  Alert,
  Fade,
  Collapse,
  Zoom
} from '@mui/material'

import { encode } from '@/configs/encryption'
import { useCart } from '@/hooks/useCart'

const money = n => {
  // Handle null, undefined, or non-numeric values
  const num = parseFloat(n)

  return isNaN(num) ? '€0.00' : `€${num.toFixed(2)}`
}

// Cart API utility functions
const cartAPI = {
  // Update quantity in cart
  updateQuantity: async (cartId, quantity, unitPrice) => {
    try {
      const subTotal = quantity * unitPrice
      const totalAmount = subTotal // Can add tax calculation here if needed

      const response = await axios.post('/api/cart/quantity', {
        cartId,
        quantity,
        subTotal,
        totalAmount
      })

      return response.data
    } catch (error) {
      console.error('Error updating quantity:', error)
      throw error
    }
  },

  // Remove item from cart
  removeItem: async cartId => {
    try {
      const response = await axios.post('/api/cart/remove', {
        cartId
      })

      return response.data
    } catch (error) {
      console.error('Error removing item:', error)
      throw error
    }
  },

  // Get cart count
  getCartCount: async userId => {
    try {
      const response = await axios.post('/api/cart/count', {
        userId
      })

      return response.data
    } catch (error) {
      console.error('Error getting cart count:', error)
      throw error
    }
  },

  // Checkout cart items
  checkout: async orderDetails => {
    try {
      const response = await axios.post('/api/cart/checkout', {
        orderDetails
      })

      return response.data
    } catch (error) {
      console.error('Error during checkout:', error)
      throw error
    }
  }
}

export default function CheckoutPage({ storeData, onCartUpdate }) {
  console.log('CheckoutPage Debug:', storeData)
  const router = useRouter()
  const { updateCartCount } = useCart()

  console.log('CheckoutPage Debug:', storeData)

  // Ensure storeData is valid
  const validStoreData = Array.isArray(storeData) ? storeData : []

  const [stores, setStores] = useState(validStoreData)
  const [expandedStores, setExpandedStores] = useState({}) // storeId → true/false
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })
  const [loading, setLoading] = useState(false)
  const [removingItems, setRemovingItems] = useState(new Set()) // Track items being removed
  const [updatingItems, setUpdatingItems] = useState(new Set()) // Track items being updated

  // Get userId from localStorage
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

  // Update stores when storeData prop changes
  useEffect(() => {
    const newValidStoreData = Array.isArray(storeData) ? storeData : []

    setStores(newValidStoreData)
  }, [storeData])

  // Helper function to show snackbar messages
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity })
  }

  const toggleExpand = storeId => {
    setExpandedStores(prev => ({ ...prev, [storeId]: !prev[storeId] }))
  }

  const updateStoreProducts = (storeId, updater) => {
    setStores(prev =>
      prev.map(store => (store.id === storeId ? { ...store, products: updater([...store.products]) } : store))
    )
  }

  const increment = async (storeId, pid) => {
    const store = stores.find(s => s.id === storeId)
    const product = store?.products.find(p => p.id === pid)

    if (!product || !product.cartId) return

    const currentQty = parseInt(product.qty || 0)
    const maxQty = parseInt(product.max || 99)
    const newQty = Math.min(currentQty + 1, maxQty)

    if (newQty === currentQty) {
      showSnackbar('Maximum quantity reached', 'warning')

      return
    }

    const itemKey = `${storeId}-${pid}`

    try {
      // Add item to updating set for animation
      setUpdatingItems(prev => new Set(prev).add(itemKey))

      // Optimistically update the UI first
      updateStoreProducts(storeId, prods => prods.map(p => (p.id === pid ? { ...p, qty: newQty } : p)))

      // Then make the API call
      await cartAPI.updateQuantity(product.cartId, newQty, product.price)

      showSnackbar('Quantity updated successfully', 'success')

      // Update cart count in navbar
      updateCartCount()

      // Trigger cart update callback if provided
      if (onCartUpdate) onCartUpdate()
    } catch (error) {
      // Revert the optimistic update on error
      updateStoreProducts(storeId, prods => prods.map(p => (p.id === pid ? { ...p, qty: currentQty } : p)))
      showSnackbar('Failed to update quantity', 'error')
      console.error('Error incrementing quantity:', error)
    } finally {
      // Remove from updating set after a short delay for animation
      setTimeout(() => {
        setUpdatingItems(prev => {
          const newSet = new Set(prev)

          newSet.delete(itemKey)

          return newSet
        })
      }, 300)
    }
  }

  const decrement = async (storeId, pid) => {
    const store = stores.find(s => s.id === storeId)
    const product = store?.products.find(p => p.id === pid)

    if (!product || !product.cartId) return

    const currentQty = parseInt(product.qty || 1)

    if (currentQty <= 1) {
      showSnackbar('Product quantity cannot be less than 1', 'warning')

      return
    }

    const newQty = currentQty - 1
    const itemKey = `${storeId}-${pid}`

    try {
      // Add item to updating set for animation
      setUpdatingItems(prev => new Set(prev).add(itemKey))

      // Optimistically update the UI first
      updateStoreProducts(storeId, prods => prods.map(p => (p.id === pid ? { ...p, qty: newQty } : p)))

      // Then make the API call
      await cartAPI.updateQuantity(product.cartId, newQty, product.price)

      showSnackbar('Quantity updated successfully', 'success')

      // Update cart count in navbar
      updateCartCount()

      // Trigger cart update callback if provided
      if (onCartUpdate) onCartUpdate()
    } catch (error) {
      // Revert the optimistic update on error
      updateStoreProducts(storeId, prods => prods.map(p => (p.id === pid ? { ...p, qty: currentQty } : p)))
      showSnackbar('Failed to update quantity', 'error')
      console.error('Error decrementing quantity:', error)
    } finally {
      // Remove from updating set after a short delay for animation
      setTimeout(() => {
        setUpdatingItems(prev => {
          const newSet = new Set(prev)

          newSet.delete(itemKey)

          return newSet
        })
      }, 300)
    }
  }

  const removeItem = async (storeId, pid) => {
    const store = stores.find(s => s.id === storeId)
    const product = store?.products.find(p => p.id === pid)

    if (!product || !product.cartId) return

    const itemKey = `${storeId}-${pid}`

    try {
      // Add item to removing set for animation
      setRemovingItems(prev => new Set(prev).add(itemKey))

      // Wait for fade out animation
      await new Promise(resolve => setTimeout(resolve, 300))

      // Make API call
      await cartAPI.removeItem(product.cartId)

      // Remove from UI after API success
      updateStoreProducts(storeId, prods => prods.filter(p => p.id !== pid))

      showSnackbar('Product removed from cart successfully', 'success')

      // Update cart count in navbar
      updateCartCount()

      // Trigger cart update callback if provided
      if (onCartUpdate) onCartUpdate()
    } catch (error) {
      showSnackbar('Failed to remove product', 'error')
      console.error('Error removing item:', error)
    } finally {
      // Remove from removing set
      setRemovingItems(prev => {
        const newSet = new Set(prev)

        newSet.delete(itemKey)

        return newSet
      })
    }
  }

  const handleCheckout = async storeId => {
    const store = stores.find(s => s.id === storeId)

    if (!store || !store.products || store.products.length === 0) return

    console.log('Checkout Debug:', { storeId, store })

    try {
      //setLoading(true)

      // Encrypt the vendor ID for secure transmission
      const encryptedVendorId = encode(storeId.toString())

      console.log('Encrypted vendor ID:', encryptedVendorId)

      // Navigate to checkout page with encrypted vendor ID
      router.push(`/checkout?v=${encodeURIComponent(encryptedVendorId)}`)

      // Trigger cart update callback if provided
      if (onCartUpdate) onCartUpdate()
    } catch (error) {
      showSnackbar('Failed to proceed to checkout', 'error')
      console.error('Error during checkout:', error)
    } finally {
      //setLoading(false)
    }
  }

  return (
    <Box className='p-4 md:p-6  min-h-screen space-y-6'>
      {stores &&
        stores
          .map(store => {
            // Ensure store and products exist and are valid
            if (!store || !store.products || !Array.isArray(store.products)) {
              return null
            }

            const sub = store.products.reduce((acc, p) => {
              const price = parseFloat(p?.price || 0)
              const qty = parseInt(p?.qty || 0)

              return acc + price * qty
            }, 0)

            const taxRate = parseFloat(store.taxRate || 0)
            const deliveryFee = parseFloat(store.deliveryFee || 0)

            const tax = sub * taxRate
            const delivery = deliveryFee
            const total = sub + tax + delivery
            const emptyState = store.products.length === 0

            const isExpanded = expandedStores[store.id]
            const visibleProducts = isExpanded ? store.products : store.products.slice(0, 2)
            const hasMore = store.products.length > 2

            return (
              <Card key={store.id} className='p-4'>
                <Grid container spacing={3}>
                  {/* Left: Product List */}
                  <Grid item xs={12} md={8}>
                    <Card className='dark:bg-slate-800 dark:bg-opacity-50'>
                      <CardContent>
                        <Box className='flex items-center justify-between gap-3 mb-4'>
                          <Box className='flex items-center gap-3'>
                            <Avatar src={store.logo} alt={store.name} sx={{ width: 40, height: 40 }} />
                            <Box>
                              <Typography variant='h6' className='font-semibold text-gray-900 dark:text-gray-50'>
                                {store.name}
                              </Typography>
                              {store.distanceText && (
                                <Typography variant='body2' color='text.secondary' className='flex items-center gap-1'>
                                  <i className='ri-map-pin-line text-sm' />
                                  {store.distanceText} away
                                </Typography>
                              )}
                            </Box>
                          </Box>
                          <Typography variant='body2' color='text.secondary'>
                            {store.products.length} item{store.products.length !== 1 ? 's' : ''}
                          </Typography>
                        </Box>

                        <Divider className='my-2' />

                        {emptyState ? (
                          <Box className='py-10 text-center'>
                            <Typography variant='h6' color='text.secondary'>
                              No items in this store
                            </Typography>
                            <Button className='mt-3' variant='outlined' href='/'>
                              Continue Shopping
                            </Button>
                          </Box>
                        ) : (
                          <>
                            <Box className='space-y-3'>
                              {visibleProducts.map(p => {
                                const itemKey = `${store.id}-${p.id}`
                                const isRemoving = removingItems.has(itemKey)
                                const isUpdating = updatingItems.has(itemKey)

                                return (
                                  <Collapse key={p.id} in={!isRemoving} timeout={300}>
                                    <Fade in={!isRemoving} timeout={300}>
                                      <Card
                                        className='shadow-none border border-gray-100'
                                        sx={{
                                          transition: 'all 0.3s ease',
                                          transform: isUpdating ? 'scale(1.02)' : 'scale(1)',
                                          boxShadow: isUpdating ? '0 4px 20px rgba(0,0,0,0.1)' : 'none'
                                        }}
                                      >
                                        <CardContent className='!p-3 md:!p-4'>
                                          <Box className='grid grid-cols-[72px_1fr_auto] md:grid-cols-[96px_1fr_auto] gap-3 md:gap-4 items-center'>
                                            {/* Image */}
                                            <Box
                                              component='img'
                                              src={p.img}
                                              alt={p.name}
                                              className='w-[72px] h-[72px] md:w-24 md:h-24 object-cover rounded-xl'
                                            />

                                            {/* Name + Desc */}
                                            <Box className='min-w-0'>
                                              <Typography
                                                variant='subtitle1'
                                                className='font-semibold truncate text-gray-900 dark:text-gray-50'
                                                title={p.name}
                                              >
                                                {p.name}
                                              </Typography>
                                              <Typography variant='body2' color='text.secondary' className='truncate'>
                                                {p.desc}
                                              </Typography>
                                              <Box className='mt-2 md:hidden'>
                                                <Tooltip title='Remove'>
                                                  <IconButton
                                                    onClick={() => removeItem(store.id, p.id)}
                                                    size='small'
                                                    disabled={isRemoving}
                                                  >
                                                    <i className='ri-delete-bin-line' />
                                                  </IconButton>
                                                </Tooltip>
                                              </Box>
                                            </Box>

                                            {/* Qty + Price */}
                                            <Box className='flex items-center gap-3 md:gap-4'>
                                              <Zoom in={true} timeout={300}>
                                                <Box
                                                  className='flex items-center border rounded-full px-2 py-1'
                                                  sx={{
                                                    transition: 'all 0.2s ease',
                                                    borderColor: isUpdating ? 'primary.main' : 'inherit',
                                                    backgroundColor: isUpdating ? 'primary.50' : 'transparent'
                                                  }}
                                                >
                                                  <IconButton
                                                    onClick={() => decrement(store.id, p.id)}
                                                    size='small'
                                                    disabled={isUpdating}
                                                  >
                                                    <i className='ri-subtract-line' />
                                                  </IconButton>
                                                  <Typography
                                                    className='mx-2 min-w-6 text-center select-none'
                                                    sx={{
                                                      transition: 'all 0.2s ease',
                                                      fontWeight: isUpdating ? 'bold' : 'normal',
                                                      color: isUpdating ? 'primary.main' : 'inherit'
                                                    }}
                                                  >
                                                    {parseInt(p?.qty || 0)}
                                                  </Typography>
                                                  <IconButton
                                                    onClick={() => increment(store.id, p.id)}
                                                    size='small'
                                                    disabled={isUpdating}
                                                  >
                                                    <i className='ri-add-line' />
                                                  </IconButton>
                                                </Box>
                                              </Zoom>

                                              <Box className='text-right w-24'>
                                                <Typography
                                                  variant='subtitle1'
                                                  className='font-semibold'
                                                  sx={{
                                                    transition: 'all 0.2s ease',
                                                    color: isUpdating ? 'primary.main' : 'inherit'
                                                  }}
                                                >
                                                  {money(parseFloat(p?.price || 0) * parseInt(p?.qty || 0))}
                                                </Typography>
                                                <Typography variant='caption' color='text.secondary'>
                                                  {money(parseFloat(p?.price || 0))} each
                                                </Typography>
                                              </Box>

                                              <Box className='hidden md:block'>
                                                <Tooltip title='Remove'>
                                                  <IconButton
                                                    onClick={() => removeItem(store.id, p.id)}
                                                    disabled={isRemoving}
                                                    sx={{
                                                      transition: 'all 0.2s ease',
                                                      '&:hover': {
                                                        backgroundColor: 'error.lighter',
                                                        color: 'error.main'
                                                      }
                                                    }}
                                                  >
                                                    <i className='ri-delete-bin-line' />
                                                  </IconButton>
                                                </Tooltip>
                                              </Box>
                                            </Box>
                                          </Box>
                                        </CardContent>
                                      </Card>
                                    </Fade>
                                  </Collapse>
                                )
                              })}
                            </Box>

                            {hasMore && (
                              <Box className='text-center mt-3'>
                                <Button variant='text' onClick={() => toggleExpand(store.id)} size='small'>
                                  {isExpanded ? 'Show Less' : `Show ${store.products.length - 2} More`}
                                </Button>
                              </Box>
                            )}
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Right: Summary */}
                  <Grid item xs={12} md={4}>
                    <Card className='sticky dark:text-gray-50 dark:bg-slate-800 dark:bg-opacity-50'>
                      <CardContent>
                        <Typography variant='h6' className='font-semibold mb-2'>
                          Order Summary
                        </Typography>
                        <Box className='flex justify-between py-1'>
                          <Typography color='text.secondary'>Subtotal</Typography>
                          <Typography>{money(sub)}</Typography>
                        </Box>
                        <Box className='flex justify-between py-1'>
                          <Typography color='text.secondary'>Tax </Typography>
                          <Typography>{money(tax)}</Typography>
                        </Box>
                        <Box className='flex justify-between py-1'>
                          <Typography color='text.secondary'>Delivery</Typography>
                          <Typography>{delivery === 0 ? 'Free' : money(delivery)}</Typography>
                        </Box>
                        <Divider className='my-2' />
                        <Box className='flex justify-between py-1 font-semibold'>
                          <Typography>Total</Typography>
                          <Typography className='text-red-600'>{money(total)}</Typography>
                        </Box>
                        <Button
                          fullWidth
                          variant='contained'
                          className='mt-3'
                          disabled={emptyState || loading}
                          onClick={() => handleCheckout(store.id)}
                        >
                          {loading ? 'Processing...' : 'Proceed to Payment'}
                        </Button>
                        <Button fullWidth variant='text' className='mt-2' href='/'>
                          Continue Shopping
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Card>
            )
          })
          .filter(Boolean)}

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
        className='bg-green-300 text-green-800 font-semibold'
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{
            width: '100%',
            opacity: 1,
            backgroundColor:
              snackbar.severity === 'success'
                ? '#4caf50'
                : snackbar.severity === 'error'
                  ? '#f44336'
                  : snackbar.severity === 'warning'
                    ? '#f44336'
                    : '#2196f3',
            color: 'white',
            fontWeight: 'bold',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            '& .MuiAlert-icon': {
              color: 'white'
            },
            '& .MuiAlert-action': {
              color: 'white'
            }
          }}
          className='p-1'
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
