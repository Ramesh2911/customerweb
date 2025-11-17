'use client'

import React, { useEffect, useState, useCallback } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import { Box, Card, CardContent, Typography, Button, CircularProgress, Alert, Grid, Chip } from '@mui/material'
import axios from 'axios'

const CheckoutSuccess = () => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [orderDetails, setOrderDetails] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [stripeSessionData, setStripeSessionData] = useState(null)

  const sessionId = searchParams.get('session_id')
  const orderId = searchParams.get('order_id')
  const [stripePaymentId, setStripePaymentId] = useState(null)

  // Fetch Stripe session to get payment_intent (stripe_payment_id)
  const fetchStripeSession = useCallback(async () => {
    // Prefer explicit sessionId from query. If missing, try a stored session id in localStorage.
    let sid = sessionId

    if (!sid && typeof window !== 'undefined') {
      sid = localStorage.getItem('currentStripeSessionId')
    }

    if (!sid) return

    try {
      setLoading(true)
      const stripeRes = await axios.get(`/api/checkout/get-session?session_id=${sid}`)
      const session = stripeRes.data.session

      // Persist session id so reloads can recover it
      if (typeof window !== 'undefined' && sid) {
        try {
          localStorage.setItem('stripe_session_id', sid)
        } catch (_) {
          // no-op if storage fails
        }
      }

      if (session && session.payment_intent) {
        setStripePaymentId(session.payment_intent)
        setStripeSessionData(session) // Store complete session data

        // Check if we have stored order data for this session
        const orderStorageKey = `order_${sid}`
        const storedOrderData = localStorage.getItem(orderStorageKey)

        if (storedOrderData && session.payment_status === 'paid') {
          await createOrderFromStripePayment(JSON.parse(storedOrderData), session)
        }
      } else {
        setError('Failed to fetch Stripe payment ID')
      }
    } catch (err) {
      setError('Failed to fetch Stripe payment ID')
    } finally {
      setLoading(false)
    }
  }, [sessionId])

  // Create order after successful Stripe payment
  const createOrderFromStripePayment = async (originalOrderData, stripeSession) => {
    try {
      // Calculate proper totals from products
      const productSubtotal = originalOrderData.products.reduce((sum, product) => {
        return sum + (parseFloat(product.total_price) || 0)
      }, 0)

      const deliveryFee = parseFloat(originalOrderData.deliveryFee) || 0
      const calculatedTotal = productSubtotal + deliveryFee

      // Enhance order data with Stripe payment details
      const enhancedOrderData = {
        ...originalOrderData,

        // Use calculated totals instead of potentially incorrect ones
        subtotal: productSubtotal,
        total: calculatedTotal,
        stripePaymentId: stripeSession.payment_intent,
        stripeCustomerId: stripeSession.customer,
        stripePaymentMethod: stripeSession.payment_method_types?.[0] || 'card',
        paymentStatus: 'completed',
        currency: stripeSession.currency,
        customerEmail: stripeSession.customer_details?.email || originalOrderData.customerEmail,

        // Update customer info from Stripe if available
        customerName: stripeSession.customer_details?.name || originalOrderData.customerName,
        customerMobile: stripeSession.customer_details?.phone || originalOrderData.customerMobile
      }

      // Call the place-order API with Stripe payment details
      const orderResponse = await axios.post('/api/order/place-order', {
        orderDetails: enhancedOrderData,
        isStripeOrder: true,
        stripeSessionId: stripeSession.id
      })

      if (orderResponse.data.status === 200) {
        // Clean up localStorage
        const orderStorageKey = `order_${stripeSession.id}`

        localStorage.removeItem(orderStorageKey)
        localStorage.removeItem('currentStripeSessionId')

        // Set order details for display
        setOrderDetails({
          id: orderResponse.data.orderId || stripeSession.id,
          stripe_payment_id: stripeSession.payment_intent,
          stripe_payment_method: stripeSession.payment_method_types?.[0] || 'NA',
          full_name: enhancedOrderData.customerName,
          total_amount: enhancedOrderData.total.toFixed(2),
          payment_status: 'completed',
          shipping_address: enhancedOrderData.selectedAddress
            ? `${enhancedOrderData.selectedAddress.house}, ${enhancedOrderData.selectedAddress.city}`
            : 'Address from Stripe',
          created_at: new Date().toISOString(),
          paid_at: new Date().toISOString()
        })
      } else {
        setError('Order creation failed after successful payment')
      }
    } catch (error) {
      setError('Failed to create order after payment')
    }
  }

  // Fallback: fetch order details directly by internal order id (if provided in the success URL)
  const fetchOrderByOrderId = useCallback(async () => {
    if (!orderId) return

    try {
      setLoading(true)
      const response = await axios.get(`/api/order/view-order?order_id=${orderId}`)

      if (response.data.status === 200) {
        setOrderDetails(response.data.order)

        // if order contains stripe payment id, keep parity with other flow

        if (response.data.order && response.data.order.stripe_payment_id) {
          setStripePaymentId(response.data.order.stripe_payment_id)
        }
      } else {
        setError('Failed to fetch order details')
      }
    } catch (err) {
      setError('Failed to fetch order details')
    } finally {
      setLoading(false)
    }
  }, [orderId])

  // Fetch order details using stripe_payment_id
  const fetchOrderDetails = useCallback(async () => {
    if (!stripePaymentId) return

    try {
      setLoading(true)
      const response = await axios.get(`/api/order/view-order?stripe_payment_id=${stripePaymentId}`)

      if (response.data.status == 200) {
        setOrderDetails(response.data.order)
        console.log('Order details fetched:', response.data.order)
      } else {
        // Since we're not saving orders to database, create a mock order for display
        setOrderDetails({
          id: `stripe_${stripePaymentId}`,
          stripe_payment_id: stripePaymentId,
          stripe_payment_method: 'Credit/Debit Card',
          full_name: 'Customer',
          total_amount: 'NA',
          payment_status: 'NA',
          shipping_address: 'Address not available',
          created_at: new Date().toISOString(),
          paid_at: new Date().toISOString()
        })
      }
    } catch (err) {
      // If the API returned 404 (order not found), try fallback by order_id if available
      const status = err?.response?.status

      if (status === 404 && orderId) {
        // Attempt to fetch by internal order id
        fetchOrderByOrderId()

        return
      }

      if (status === 404) {
        // Since we're not saving orders to database, create a mock order for display
        setOrderDetails({
          id: stripePaymentId ? `stripe_${stripePaymentId}` : 'temp_order',
          stripe_payment_id: stripePaymentId,
          full_name: 'Customer',
          total_amount: '0.00',
          payment_status: 'completed',
          shipping_address: 'Address not available',
          created_at: new Date().toISOString(),
          paid_at: new Date().toISOString()
        })
        setError(null) // Clear the error since we're showing a mock order
      } else {
        setError('Failed to fetch order details')
      }
    } finally {
      setLoading(false)
    }
  }, [stripePaymentId, fetchOrderByOrderId, orderId])

  // If the success URL includes an internal order id, fetch it directly
  useEffect(() => {
    if (orderId) {
      fetchOrderByOrderId()
    }
  }, [orderId, fetchOrderByOrderId])

  useEffect(() => {
    if (sessionId) {
      fetchStripeSession()
    }
  }, [sessionId, fetchStripeSession])

  useEffect(() => {
    if (stripePaymentId) {
      fetchOrderDetails()
    }
  }, [stripePaymentId, fetchOrderDetails])

  const handleContinueShopping = () => {
    router.push('/')
  }

  const handleViewOrders = () => {
    router.push('/orders')
  }

  if (loading) {
    return (
      <Box className='min-h-screen flex items-center justify-center'>
        <Box className='text-center'>
          <CircularProgress size={60} className='mb-4' />
          <Typography variant='h6'>Processing your order...</Typography>
        </Box>
      </Box>
    )
  }

  if (error) {
    return (
      <Box className='min-h-screen flex items-center justify-center p-4'>
        <Card className='max-w-md w-full'>
          <CardContent className='text-center p-6'>
            <Alert severity='error' className='mb-4'>
              {error}
            </Alert>
            <Button variant='contained' onClick={handleContinueShopping}>
              Continue Shopping
            </Button>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box className='min-h-screen bg-gray-50 py-8 px-4'>
      <Box className='max-w-2xl mx-auto'>
        {/* Success Header */}
        <Card className='mb-6 shadow-lg'>
          <CardContent className='text-center p-8'>
            <Box className='w-20 h-20 flex items-center justify-center mx-auto mb-4'>
              <img src='/images/verified.png' alt='Order Confirmed' className='w-20 h-20 object-contain' />
            </Box>
            <Typography variant='h4' className='font-bold text-green-600 mb-2'>
              Order Confirmed!
            </Typography>
            <Typography variant='body1' className='text-gray-600 mb-4'>
              Thank you for your purchase! Your order has been successfully placed and payment confirmed.
            </Typography>
            {/* <Typography variant='body2' className='text-gray-500'>
              Order confirmation details have been sent to your email.
            </Typography> */}
          </CardContent>
        </Card>

        {/* Order Details */}
        {orderDetails && (
          <Card className='mb-6 shadow-lg'>
            <CardContent className='p-6'>
              <Typography variant='h6' className='font-semibold mb-4'>
                Order Summary
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='text-gray-600 font-semibold'>
                    Order Number
                  </Typography>
                  <Typography variant='body1' className='font-medium'>
                    #{orderDetails.oid}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='text-gray-600 font-semibold'>
                    Order Date
                  </Typography>
                  <Typography variant='body1'>
                    {new Date(orderDetails.created_at || orderDetails.paid_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='text-gray-600 font-semibold'>
                    Customer Name
                  </Typography>
                  <Typography variant='body1'>{orderDetails.full_name}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='text-gray-600 font-semibold'>
                    Payment Method
                  </Typography>
                  <Box className='flex items-center gap-2'>
                    <i className='ri-bank-card-line text-blue-600 '></i>
                    <Typography variant='body1'>{orderDetails.stripe_payment_method}</Typography>
                    <Chip label='Paid' color='success' size='small' />
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant='subtitle2' className='text-gray-600 font-semibold '>
                    Delivery Address
                  </Typography>
                  <Typography variant='body1'>{orderDetails.shipping_address}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Box className='bg-green-50 p-4 rounded-lg border border-green-200'>
                    <Typography variant='subtitle2' className='text-gray-600 mb-1 '>
                      Total Amount Paid
                    </Typography>
                    <Typography variant='h5' className='font-bold text-green-700'>
                      €{parseFloat(orderDetails.total_amount).toFixed(2)}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* Order Status & Next Steps */}
        {/* <Card className='mb-6 shadow-lg'>
          <CardContent className='p-6'>
            <Typography variant='h6' className='font-semibold mb-4'>
              Order Status & Delivery
            </Typography>

            <Box className='space-y-4'>
              <Box className='flex items-center gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200'>
                <Box className='w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center'>
                  <i className='ri-check-line text-xl text-white'></i>
                </Box>
                <Box>
                  <Typography variant='subtitle1' className='font-semibold text-blue-700'>
                    Order Confirmed
                  </Typography>
                  <Typography variant='body2' className='text-blue-600'>
                    Your order has been received and is being processed
                  </Typography>
                </Box>
              </Box>

              <Box className='flex items-center gap-4 p-4 bg-orange-50 rounded-lg border border-orange-200'>
                <Box className='w-12 h-12 bg-orange-600 rounded-full flex items-center justify-center'>
                  <i className='ri-time-line text-xl text-white'></i>
                </Box>
                <Box>
                  <Typography variant='subtitle1' className='font-semibold text-orange-700'>
                    Preparing Your Order
                  </Typography>
                  <Typography variant='body2' className='text-orange-600'>
                    We&apos;re getting your items ready for delivery
                  </Typography>
                </Box>
              </Box>

              <Box className='flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200'>
                <Box className='w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center'>
                  <i className='ri-truck-line text-xl text-white'></i>
                </Box>
                <Box>
                  <Typography variant='subtitle1' className='font-semibold text-gray-600'>
                    Out for Delivery
                  </Typography>
                  <Typography variant='body2' className='text-gray-500'>
                    You&apos;ll receive a notification when your order is on the way
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card> */}

        {/* Important Information */}
        {/* <Card className='mb-6 shadow-lg'>
          <CardContent className='p-6'>
            <Typography variant='h6' className='font-semibold mb-4'>
              Important Information
            </Typography>

            <Box className='space-y-3'>
              <Alert severity='success' className='mb-4'>
                <Typography variant='body2'>
                  <strong> Payment Confirmed:</strong> Your payment of €
                  {orderDetails ? parseFloat(orderDetails.total_amount).toFixed(2) : '0.00'} has been successfully
                  processed.
                </Typography>
              </Alert>

              <Alert severity='info' className='mb-4'>
                <Typography variant='body2'>
                  <strong> Email Confirmation:</strong> A detailed order confirmation has been sent to your email
                  address.
                </Typography>
              </Alert>

              <Alert severity='info'>
                <Typography variant='body2'>
                  <strong> Order Updates:</strong> You&apos;ll receive SMS and email notifications about your delivery
                  status.
                </Typography>
              </Alert>
            </Box>
          </CardContent>
        </Card> */}

        {/* Action Buttons */}
        <Card className='shadow-lg'>
          <CardContent className='p-6'>
            <Typography variant='h6' className='font-semibold mb-4'>
              What would you like to do next?
            </Typography>

            <Box className='flex flex-col sm:flex-row gap-3 mt-6'>
              <Button
                variant='contained'
                color='primary'
                onClick={handleContinueShopping}
                className='flex-1'
                startIcon={<i className='ri-shopping-bag-line'></i>}
                size='large'
              >
                Continue Shopping
              </Button>

              <Button
                variant='outlined'
                onClick={handleViewOrders}
                className='flex-1'
                startIcon={<i className='ri-file-list-line'></i>}
                size='large'
              >
                Track My Orders
              </Button>
            </Box>

            <Box className='mt-4 p-4 bg-gray-50 rounded-lg'>
              <Typography variant='body2' className='text-gray-600 text-center'>
                Need help? Contact our customer support at{' '}
                <a href='mailto:support@deligo.com' className='text-blue-600 hover:underline'>
                  support@deligo.com
                </a>{' '}
                or call{' '}
                <a href='tel:+351123456789' className='text-blue-600 hover:underline'>
                  +351 123 456 789
                </a>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}

export default CheckoutSuccess
