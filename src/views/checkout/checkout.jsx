'use client'

import React, { useState } from 'react'

import { useRouter } from 'next/navigation'

import axios from 'axios'

import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  Divider,
  Chip,
  Snackbar,
  Alert
} from '@mui/material'

import { getDistanceInfo } from '@/utils/distanceCalculator'
import { useCart } from '@/hooks/useCart'
import AddressManager from '@/components/address/AddressManagerUser'

const CheckoutPage = ({
  userData,
  productDetails,
  homeAddress,
  allAddresses = [],
  vendorData,
  checkoutSummary,
  onClose,
  onRefreshAddresses
}) => {
  console.log('CheckoutPage received props:', {
    userData,
    productDetails,
    homeAddress,
    allAddresses,
    vendorData,
    checkoutSummary
  })

  const [selectedAddress, setSelectedAddress] = useState('1')

  const [paymentMethod, setPaymentMethod] = useState('card')

  const [loading, setLoading] = useState(false)

  // Snackbar state for notifications
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' })

  const router = useRouter()
  const { updateCartCount } = useCart()

  // Helper function to show snackbar messages
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity })
  }

  // Update selected address when addresses are loaded
  React.useEffect(() => {
    if (allAddresses && allAddresses.length > 0) {
      // Find the first active address or default to first address
      const activeAddress = allAddresses.find(addr => addr.is_active == 1 || addr.is_active === true) || allAddresses[0]

      setSelectedAddress(activeAddress.id?.toString() || '1')
    } else if (homeAddress?.id) {
      setSelectedAddress(homeAddress.id.toString())
    }
  }, [allAddresses, homeAddress])

  const [orderInfo, setOrderInfo] = useState({
    additionalInfo: ''
  })

  // Handle address selection from AddressManager
  const handleAddressSelection = addressId => {
    setSelectedAddress(addressId)
    console.log('Address selected in checkout:', addressId)
  }

  // Handle address refresh from AddressManager
  const handleAddressRefresh = () => {
    console.log('Addresses refreshed in checkout')

    // Trigger a re-render by updating the allAddresses from parent
    // This could be enhanced to actually refresh the address data
    if (typeof onRefreshAddresses === 'function') {
      onRefreshAddresses()
    }
  }

  // Use the actual product details passed from the cart and extract store information
  const storeOrders =
    productDetails && productDetails.length > 0
      ? [
          {
            // Use vendor data directly from props if available, otherwise extract from first product
            storeInfo: vendorData
              ? {
                  name: vendorData.name || 'Store',
                  vendorId: vendorData.id,
                  latitude: vendorData.latitude || vendorData.vendorLatitude,
                  longitude: vendorData.longitude || vendorData.vendorLongitude,
                  logo: vendorData.logo,
                  openTime: vendorData.openTime,
                  closeTime: vendorData.closeTime,
                  address: vendorData.address,
                  deliveryFee: vendorData.deliveryFee,
                  taxRate: vendorData.taxRate,
                  isActive: vendorData.isActive || 'A' // Vendor is active if we can checkout
                }
              : {
                  name: productDetails[0]?.company_name || 'Store',
                  vendorId: productDetails[0]?.vendor_id,
                  latitude: productDetails[0]?.latitude,
                  longitude: productDetails[0]?.longitude,
                  logo: productDetails[0]?.shop_logo,
                  openTime: productDetails[0]?.shop_open_time,
                  closeTime: productDetails[0]?.shop_close_time,
                  isActive: productDetails[0]?.is_active
                },
            storeName: vendorData?.name || productDetails[0]?.company_name || 'Your Order',
            products: productDetails.map(product => {
              // Get the actual price per unit, quantity, discount
              const unitPrice = parseFloat(product.price || product.unit_price || 0)
              const quantity = parseInt(product.quantity || product.qty || 0)
              const discount = parseFloat(product.discount || 0)

              // Calculate total amount: (unitPrice * quantity) - discount
              const subtotal = unitPrice * quantity
              const totalAmount = subtotal - discount

              console.log('Mapping product with calculation:', {
                original: product,
                calculated: {
                  unitPrice,
                  quantity,
                  discount,
                  subtotal: subtotal.toFixed(2),
                  totalAmount: totalAmount.toFixed(2)
                }
              })

              return {
                id: product.product_id || product.productId || product.id,
                name: product.product_name || product.name,
                description: product.product_description || product.desc,
                sku: product.sku,
                qty: quantity,
                price: unitPrice.toFixed(2),
                totalAmount: totalAmount.toFixed(2),
                discount: discount,
                image: product.product_image || product.img,
                maxQty: product.max_qty || product.max
              }
            })
          }
        ]
      : null

  console.log('Final storeOrders:', storeOrders)

  const handleOrderInfoChange = e => {
    setOrderInfo({ ...orderInfo, [e.target.name]: e.target.value })
  }

  // Handle place order
  const handlePlaceOrder = async () => {
    try {
      setLoading(true)

      // Get selected address details from allAddresses
      let selectedAddressData = allAddresses.find(addr => addr.id?.toString() === selectedAddress)

      if (!selectedAddressData) {
        showSnackbar('Please select a delivery address', 'warning')
        setLoading(false)

        return
      }

      // Format the address data for the order
      selectedAddressData = {
        id: selectedAddressData.id,
        name: selectedAddressData.full_name || userData?.userFullname,
        phone: selectedAddressData.mobile || userData?.userMobile,
        full_name: selectedAddressData.full_name || userData?.userFullname,
        mobile: selectedAddressData.mobile || userData?.userMobile,
        house: selectedAddressData.house,
        street: selectedAddressData.street,
        city: selectedAddressData.city,
        district: selectedAddressData.district,
        country: selectedAddressData.country_label || selectedAddressData.country_code,
        postal_code: selectedAddressData.postal_code,
        latitude: selectedAddressData.latitude || selectedAddressData.lat,
        longitude: selectedAddressData.longitude || selectedAddressData.lng
      }

      // Validate products
      if (!productDetails || productDetails.length === 0) {
        showSnackbar('No products in cart', 'error')
        setLoading(false)

        return
      }

      // Calculate totals from products
      const calculatedSubtotal = productDetails.reduce((total, product) => {
        const unitPrice = parseFloat(product.price || product.unit_price || 0)
        const quantity = parseInt(product.quantity || product.qty || 1)
        const discount = parseFloat(product.discount || 0)

        return total + (unitPrice * quantity - discount)
      }, 0)

      const deliveryFee = checkoutSummary?.delivery || vendorData?.deliveryFee || 2.5
      const calculatedTotal = calculatedSubtotal + deliveryFee

      console.log('Calculated order totals:', {
        calculatedSubtotal,
        deliveryFee,
        calculatedTotal,
        checkoutSummaryValues: {
          subtotal: checkoutSummary?.subtotal,
          total: checkoutSummary?.total,
          delivery: checkoutSummary?.delivery
        }
      })

      // Prepare order data
      const orderData = {
        userID: userData?.userID,
        paymentMethod,
        subtotal: calculatedSubtotal, // Use calculated value instead of potentially 0 checkoutSummary
        total: calculatedTotal, // Use calculated value instead of potentially 0 checkoutSummary
        deliveryFee: deliveryFee,
        discount: 0,
        notes: orderInfo.additionalInfo || '',

        // Address information
        selectedAddress: selectedAddressData,

        // Customer information
        customerName: selectedAddressData.name || userData?.userFullname,
        customerMobile: selectedAddressData.phone || userData?.userMobile,
        customerEmail: userData?.userEmail || '', // Add customer email for Stripe pre-fill

        // Products with proper mapping
        products: productDetails.map(product => {
          const unitPrice = parseFloat(product.price || product.unit_price || 0)
          const quantity = parseInt(product.quantity || product.qty || 1)
          const discount = parseFloat(product.discount || 0)
          const totalPrice = unitPrice * quantity - discount

          return {
            product_id: product.product_id || product.productId || product.id,
            productId: product.product_id || product.productId || product.id, // Backup field
            product_name: product.product_name || product.name,
            sku: product.sku || '',
            quantity: quantity,
            unit_price: unitPrice,
            price: unitPrice, // Backup field
            total_price: totalPrice,
            totalAmount: totalPrice, // Backup field
            discount: discount,
            vendor_id: product.vendor_id,
            coid: product.coid || product.cart_id || product.cartId // For cart deletion
          }
        })
      }

      console.log('Placing order with data:', orderData)
      console.log('Calculated order totals:', {
        subtotalFromSummary: checkoutSummary?.subtotal,
        totalFromSummary: checkoutSummary?.total,
        deliveryFee: orderData.deliveryFee,
        finalTotal: orderData.total,
        productCount: orderData.products.length,
        products: orderData.products.map(p => ({
          name: p.product_name,
          qty: p.quantity,
          unitPrice: p.unit_price,
          totalPrice: p.total_price
        }))
      })

      // **PAYMENT METHOD HANDLING**
      if (paymentMethod === 'card') {
        // STRIPE PAYMENT INTEGRATION
        console.log('Processing Stripe payment...')

        try {
          // Create Stripe checkout session
          const stripeResponse = await axios.post('/api/checkout/create-session', {
            orderDetails: orderData
          })

          console.log('Stripe session response:', stripeResponse.data)

          if (stripeResponse.data.status === 200 && stripeResponse.data.sessionUrl) {
            console.log('Stripe session created successfully, redirecting to:', stripeResponse.data.sessionUrl)

            // Store complete order data in localStorage with session ID as key
            const sessionId = stripeResponse.data.sessionId
            const orderStorageKey = `order_${sessionId}`

            localStorage.setItem(orderStorageKey, JSON.stringify(orderData))
            localStorage.setItem('currentStripeSessionId', sessionId)

            console.log('Order data stored in localStorage with key:', orderStorageKey)

            // Redirect to Stripe Checkout
            window.location.href = stripeResponse.data.sessionUrl

            return // Don't continue with regular order placement
          } else {
            throw new Error(stripeResponse.data.message || 'Failed to create Stripe session')
          }
        } catch (stripeError) {
          console.error('Stripe payment error:', stripeError)
          showSnackbar('Payment processing failed. Please try again.', 'error')
          setLoading(false)

          return
        }
      } else {
        // NON-STRIPE PAYMENT METHODS (commented out as requested)
        console.log('Non-Stripe payment method selected:', paymentMethod)
        showSnackbar('Only card payments are currently supported', 'warning')
        setLoading(false)

        return

        /* 
        // ORIGINAL ORDER PLACEMENT FOR NON-STRIPE PAYMENTS
        // Call the place order API
        const response = await axios.post('/api/order/place-order', {
          orderDetails: orderData
        })

        console.log('Order placement response:', response.data)

        if (response.data.status === 200) {
          showSnackbar('Order placed successfully!', 'success')

          // Update cart count in navbar after successful checkout
          updateCartCount()

          // Close the checkout modal/dialog
          if (onClose) {
            onClose()
          }

          // Redirect to home page
          router.push('/')
        } else {
          showSnackbar(response.data.message || 'Failed to place order', 'error')
        }
        */
      }
    } catch (error) {
      console.error('Error placing order:', error)
      showSnackbar('Failed to place order. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Get store information from the product details
  const getStoreInfo = () => {
    if (storeOrders && storeOrders.length > 0 && storeOrders[0].storeInfo) {
      console.log('Store Orders:', storeOrders)
      console.log('Store Info:', storeOrders[0].storeInfo)

      return storeOrders[0].storeInfo
    }

    console.log('No store info available:', { storeOrders })

    return null
  }

  // Calculate distance between user and store
  const getStoreDistance = () => {
    const store = getStoreInfo()

    if (!store || !store.latitude || !store.longitude) {
      console.log('Store info missing or no coordinates:', store)

      return null
    }

    // Try to get user's coordinates from selected address
    const selectedAddr = allAddresses.find(addr => addr.id?.toString() === selectedAddress)

    if (selectedAddr && (selectedAddr.latitude || selectedAddr.lat) && (selectedAddr.longitude || selectedAddr.lng)) {
      const userLat = parseFloat(selectedAddr.latitude || selectedAddr.lat || selectedAddr.user_latitude || 0)
      const userLng = parseFloat(selectedAddr.longitude || selectedAddr.lng || selectedAddr.user_longitude || 0)

      console.log('Calculating distance between:', {
        userLat,
        userLng,
        storeLat: store.latitude,
        storeLng: store.longitude
      })

      const distanceInfo = getDistanceInfo(userLat, userLng, parseFloat(store.latitude), parseFloat(store.longitude), {
        unit: 'km',
        showDecimals: true
      })

      console.log('Distance calculation result:', distanceInfo)

      return distanceInfo.isAvailable ? distanceInfo.formatted : null
    }

    console.log('User address missing coordinates:', selectedAddr)

    return null
  }

  const storeInfo = getStoreInfo()

  return (
    <Box className='p-6'>
      {/* Close button */}
      <Box className='flex justify-between items-center mb-4'>
        <Typography variant='h4' className='font-bold'>
          Checkout
        </Typography>
        {onClose && (
          <Button variant='outlined' onClick={onClose} className='mb-2'>
            ← Back to Cart
          </Button>
        )}
      </Box>

      <Grid container spacing={4}>
        {/* Address Section */}
        <Grid item xs={12} md={7}>
          <AddressManager
            userData={userData}
            allAddresses={allAddresses}
            addressTypes={[
              { id: 1, type: 'Home' },
              { id: 2, type: 'Work' },
              { id: 3, type: 'Other' }
            ]}
            onRefreshAddresses={handleAddressRefresh}
            showTitle={true}
            allowAdd={true}
            allowEdit={true}
            allowDelete={false}
            allowToggle={true}
            onAddressSelect={handleAddressSelection}
            selectedAddressId={selectedAddress}
          />
        </Grid>

        {/* Order Summary Section */}
        <Grid item xs={12} md={5}>
          <Card className='shadow-lg rounded-2xl'>
            <CardContent>
              {/* Store Information */}
              {storeInfo && (
                <Box className='mb-4'>
                  <Typography variant='h6' className='mb-3 font-semibold'>
                    Store Information
                  </Typography>
                  <Box className='flex items-center gap-3 mb-3'>
                    <Box className='w-12 h-12 bg-deligo-100 rounded-full flex items-center justify-center'>
                      {storeInfo.logo ? (
                        <img src={storeInfo.logo} alt='Store Logo' className='w-8 h-8 rounded-full object-cover' />
                      ) : (
                        <img src='/asset/shop.png' alt='Store Logo' className='w-8 h-8 rounded-full object-cover' />
                      )}
                    </Box>
                    <Box className='flex-1'>
                      <Typography variant='subtitle1' className='font-semibold'>
                        {storeInfo.name}
                      </Typography>
                      <Box className='flex items-center gap-4 text-sm text-gray-600 flex-wrap'>
                        {/* {storeInfo.latitude && storeInfo.longitude && (
                          <Box className='flex items-center gap-1'>
                            <i className='ri-map-pin-line'></i>
                            <span>
                              📍 {parseFloat(storeInfo.latitude).toFixed(4)},{' '}
                              {parseFloat(storeInfo.longitude).toFixed(4)}
                            </span>
                          </Box>
                        )} */}
                        {getStoreDistance() && (
                          <Box className='flex items-center gap-1'>
                            <i className='ri-road-map-line'></i>
                            <span>{getStoreDistance()} away</span>
                          </Box>
                        )}
                        {storeInfo.openTime && storeInfo.closeTime && (
                          <Box className='flex items-center gap-1'>
                            <i className='ri-time-line'></i>
                            <span>
                              {storeInfo.openTime} - {storeInfo.closeTime}
                            </span>
                          </Box>
                        )}
                        {/* <Box className='flex items-center gap-1'>
                          <i
                            className={`ri-circle-fill text-xs ${storeInfo.isActive === 'A' ? 'text-green-500' : 'text-orange-500'}`}
                          ></i>
                          <span>{storeInfo.isActive === 'A' ? 'Active' : 'Pending'}</span>
                        </Box> */}
                      </Box>
                      {/* {storeInfo.vendorId && (
                        <Typography variant='caption' className='text-gray-500 block mt-1'>
                          Vendor ID: {storeInfo.vendorId}
                        </Typography>
                      )} */}
                    </Box>
                  </Box>
                  <Divider className='my-3' />
                </Box>
              )}

              <Typography variant='h6' className='mb-4 font-semibold'>
                Your Orders
              </Typography>

              {storeOrders && storeOrders.length > 0 ? (
                storeOrders.map((store, idx) => (
                  <Box key={idx} className='mb-4'>
                    <Typography className='font-semibold text-lg mb-2'>{store.storeName}</Typography>
                    {store.products.map((prod, i) => (
                      <Box
                        key={i}
                        className='flex justify-between items-start text-sm mb-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg'
                      >
                        <Box className='flex-1'>
                          <span className='font-medium block'>
                            {prod.name} × {prod.qty}
                          </span>
                          {prod.sku && <span className='text-gray-400 text-xs block'>SKU: {prod.sku}</span>}
                          <span className='text-gray-600 dark:text-gray-300 text-xs block'>€{prod.price} each</span>
                          {prod.discount > 0 && (
                            <span className='text-green-600 text-xs block'>💰 Discount: €{prod.discount}</span>
                          )}
                        </Box>
                        <Box className='text-right'>
                          <span className='font-semibold'>€{prod.totalAmount}</span>
                        </Box>
                      </Box>
                    ))}
                    <Divider className='my-2' />
                  </Box>
                ))
              ) : (
                <Box className='p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mb-4'>
                  <Typography variant='body2' className='text-gray-600 dark:text-gray-300 text-center'>
                    No products found in your cart.
                  </Typography>
                </Box>
              )}

              {/* Additional Order Information */}
              <Box className='mb-4'>
                <Typography variant='h6' className='mb-3 font-semibold'>
                  Order Instructions
                </Typography>
                <TextField
                  fullWidth
                  name='additionalInfo'
                  label='Additional Information (Optional)'
                  value={orderInfo.additionalInfo}
                  onChange={handleOrderInfoChange}
                  multiline
                  rows={3}
                  className='mt-2'
                  placeholder='Any special delivery instructions or order notes...'
                />
              </Box>

              {/* Order Summary */}
              <Box className='mt-4'>
                <Typography variant='h6' className='mb-3 font-semibold'>
                  Order Summary
                </Typography>

                {/* Calculate totals */}
                {(() => {
                  // Calculate subtotal from actual products
                  const calculatedSubtotal =
                    storeOrders && storeOrders.length > 0
                      ? storeOrders.reduce(
                          (total, store) =>
                            total +
                            store.products.reduce((storeTotal, product) => {
                              const unitPrice = parseFloat(product.price || 0)
                              const quantity = parseInt(product.qty || 0)
                              const discount = parseFloat(product.discount || 0)

                              return storeTotal + (unitPrice * quantity - discount)
                            }, 0),
                          0
                        )
                      : 0

                  // Use checkout summary if available, otherwise use calculated values
                  const subtotal = checkoutSummary?.subtotal || calculatedSubtotal
                  const deliveryFee = checkoutSummary?.delivery || vendorData?.deliveryFee || 2.5
                  const total = subtotal + deliveryFee

                  console.log('Order Summary Calculation:', {
                    calculatedSubtotal,
                    checkoutSummary,
                    finalValues: { subtotal, deliveryFee, total }
                  })

                  return (
                    <Box>
                      <Box className='flex justify-between items-center mb-2'>
                        <Typography variant='body2'>Subtotal</Typography>
                        <Typography variant='body2'>€{subtotal.toFixed(2)}</Typography>
                      </Box>
                      <Box className='flex justify-between items-center mb-2'>
                        <Typography variant='body2'>Delivery Fee</Typography>
                        <Typography variant='body2'>€{deliveryFee.toFixed(2)}</Typography>
                      </Box>
                      <Divider className='my-2' />
                      <Box className='flex justify-between items-center mb-3'>
                        <Typography variant='h6' className='font-semibold'>
                          Total
                        </Typography>
                        <Typography variant='h6' className='font-semibold text-deligo-800'>
                          €{total.toFixed(2)}
                        </Typography>
                      </Box>
                    </Box>
                  )
                })()}
              </Box>

              {/* Payment Options */}
              <Box className='mt-4'>
                <Typography variant='h6' className='mb-3 font-semibold'>
                  Payment Method
                </Typography>
                <RadioGroup value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className='mb-3'>
                  <FormControlLabel
                    value='card'
                    control={<Radio />}
                    label={
                      <Box className='flex items-center'>
                        <i className='ri-bank-card-line mr-2'></i>
                        Credit/Debit Card
                      </Box>
                    }
                  />
                  {/* <FormControlLabel
                    value='paypal'
                    control={<Radio />}
                    label={
                      <Box className='flex items-center'>
                        <i className='ri-paypal-line mr-2'></i>
                        PayPal
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value='cash'
                    control={<Radio />}
                    label={
                      <Box className='flex items-center'>
                        <i className='ri-money-dollar-circle-line mr-2'></i>
                        Cash on Delivery
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value='digital'
                    control={<Radio />}
                    label={
                      <Box className='flex items-center'>
                        <i className='ri-smartphone-line mr-2'></i>
                        Digital Wallet
                      </Box>
                    }
                  /> */}
                </RadioGroup>
              </Box>

              <Button
                variant='contained'
                color='secondary'
                fullWidth
                className='mt-4'
                onClick={handlePlaceOrder}
                disabled={loading}
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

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
            backgroundColor:
              snackbar.severity === 'success'
                ? '#4caf50'
                : snackbar.severity === 'error'
                  ? '#f44336'
                  : snackbar.severity === 'warning'
                    ? '#ff9800'
                    : '#2196f3',
            color: 'white',
            fontWeight: 600,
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

export default CheckoutPage
