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
        console.log('Complete Stripe Session Data:', JSON.stringify(session, null, 2))

        // Check if we have stored order data for this session
        const orderStorageKey = `order_${sid}`
        const storedOrderData = localStorage.getItem(orderStorageKey)

        if (storedOrderData && session.payment_status === 'paid') {
          console.log('Found stored order data, creating order...')
          await createOrderFromStripePayment(JSON.parse(storedOrderData), session)
        }
      } else {
        setError('Failed to fetch Stripe payment ID')
      }
    } catch (err) {
      console.error('Error fetching Stripe session:', err)
      setError('Failed to fetch Stripe payment ID')
    } finally {
      setLoading(false)
    }
  }, [sessionId])

  // Create order after successful Stripe payment
  const createOrderFromStripePayment = async (originalOrderData, stripeSession) => {
    try {
      console.log('Creating order from Stripe payment...')
      console.log('Original order data:', originalOrderData)
      console.log('Stripe session:', stripeSession)

      // Calculate proper totals from products
      const productSubtotal = originalOrderData.products.reduce((sum, product) => {
        return sum + (parseFloat(product.total_price) || 0)
      }, 0)

      const deliveryFee = parseFloat(originalOrderData.deliveryFee) || 0
      const calculatedTotal = productSubtotal + deliveryFee

      console.log('Calculated totals:', {
        productSubtotal,
        deliveryFee,
        calculatedTotal,
        stripeTotal: stripeSession.amount_total / 100
      })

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

      console.log('Enhanced order data:', enhancedOrderData)

      // Call the place-order API with Stripe payment details
      const orderResponse = await axios.post('/api/order/place-order', {
        orderDetails: enhancedOrderData,
        isStripeOrder: true,
        stripeSessionId: stripeSession.id
      })

      if (orderResponse.data.status === 200) {
        console.log('✅ Order created successfully:', orderResponse.data)

        // Clean up localStorage
        const orderStorageKey = `order_${stripeSession.id}`

        localStorage.removeItem(orderStorageKey)
        localStorage.removeItem('currentStripeSessionId')

        // Set order details for display
        setOrderDetails({
          id: orderResponse.data.orderId || stripeSession.id,
          stripe_payment_id: stripeSession.payment_intent,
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
        console.error('Failed to create order:', orderResponse.data)
        setError('Order creation failed after successful payment')
      }
    } catch (error) {
      console.error('Error creating order from Stripe payment:', error)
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
      console.error('Error fetching order details by order id:', err)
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

      if (response.data.status === 200) {
        setOrderDetails(response.data.order)
      } else {
        // Since we're not saving orders to database, create a mock order for display
        console.log('Order not found in database - creating mock order for display')
        setOrderDetails({
          id: `stripe_${stripePaymentId}`,
          stripe_payment_id: stripePaymentId,
          full_name: 'Customer',
          total_amount: '0.00',
          payment_status: 'completed',
          shipping_address: 'Address not available',
          created_at: new Date().toISOString(),
          paid_at: new Date().toISOString()
        })
      }
    } catch (err) {
      console.error('Error fetching order details:', err)

      // If the API returned 404 (order not found), try fallback by order_id if available
      const status = err?.response?.status

      if (status === 404 && orderId) {
        // Attempt to fetch by internal order id
        fetchOrderByOrderId()

        return
      }

      if (status === 404) {
        // Since we're not saving orders to database, create a mock order for display
        console.log('Order not found in database - creating mock order for display')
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
            <Box className='w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4'>
              <i className='ri-check-line text-3xl text-green-600'></i>
            </Box>
            <Typography variant='h4' className='font-bold text-green-600 mb-2'>
              Payment Successful!
            </Typography>
            <Typography variant='body1' className='text-gray-600 mb-4'>
              Thank you for your order. Your payment has been processed successfully.
            </Typography>
            {stripePaymentId && (
              <Typography variant='body2' className='text-gray-500'>
                Stripe Payment ID: {stripePaymentId}
              </Typography>
            )}
          </CardContent>
        </Card>

        {/* Order Details */}
        {orderDetails && (
          <Card className='mb-6 shadow-lg'>
            <CardContent className='p-6'>
              <Typography variant='h6' className='font-semibold mb-4'>
                Order Details
              </Typography>

              {orderDetails.id?.startsWith('stripe_') && (
                <Alert severity='info' className='mb-4'>
                  <Typography variant='body2'>
                    <strong>Debug Mode:</strong> Order data is not saved to database. This is a preview based on Stripe
                    session data.
                  </Typography>
                </Alert>
              )}

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='text-gray-600'>
                    Order ID
                  </Typography>
                  <Typography variant='body1' className='font-medium'>
                    #{orderDetails.id}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='text-gray-600'>
                    Order Date
                  </Typography>
                  <Typography variant='body1'>
                    {new Date(orderDetails.created_at || orderDetails.paid_at).toLocaleDateString()}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='text-gray-600'>
                    Customer
                  </Typography>
                  <Typography variant='body1'>{orderDetails.full_name}</Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Typography variant='subtitle2' className='text-gray-600'>
                    Payment Method
                  </Typography>
                  <Chip
                    label='Stripe'
                    color='primary'
                    variant='outlined'
                    icon={<i className='ri-bank-card-line'></i>}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant='subtitle2' className='text-gray-600'>
                    Delivery Address
                  </Typography>
                  <Typography variant='body1'>{orderDetails.shipping_address}</Typography>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant='subtitle2' className='text-gray-600'>
                    Total Amount
                  </Typography>
                  <Typography variant='h6' className='font-bold text-green-600'>
                    €{parseFloat(orderDetails.total_amount).toFixed(2)}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* Complete Stripe Session Data */}
        {stripeSessionData && (
          <Card className='mb-6 shadow-lg'>
            <CardContent className='p-6'>
              <Typography variant='h6' className='font-semibold mb-4'>
                Complete Stripe Session Data
              </Typography>

              <Alert severity='info' className='mb-4'>
                <Typography variant='body2'>
                  <strong>Debug Information:</strong> This shows all data received from Stripe.
                </Typography>
              </Alert>

              <Box className='space-y-4'>
                {/* Basic Session Info */}
                <Box>
                  <Typography variant='subtitle1' className='font-semibold mb-2 text-blue-600'>
                    Session Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant='body2' className='text-gray-600'>
                        Session ID:
                      </Typography>
                      <Typography variant='body2' className='font-mono text-sm break-all'>
                        {stripeSessionData.id}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant='body2' className='text-gray-600'>
                        Payment Intent:
                      </Typography>
                      <Typography variant='body2' className='font-mono text-sm break-all'>
                        {stripeSessionData.payment_intent}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant='body2' className='text-gray-600'>
                        Payment Status:
                      </Typography>
                      <Typography variant='body2'>{stripeSessionData.payment_status}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant='body2' className='text-gray-600'>
                        Status:
                      </Typography>
                      <Typography variant='body2'>{stripeSessionData.status}</Typography>
                    </Grid>
                  </Grid>
                </Box>

                {/* Amount Information */}
                <Box>
                  <Typography variant='subtitle1' className='font-semibold mb-2 text-green-600'>
                    Amount Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <Typography variant='body2' className='text-gray-600'>
                        Amount Total:
                      </Typography>
                      <Typography variant='body2'>€{(stripeSessionData.amount_total / 100).toFixed(2)}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant='body2' className='text-gray-600'>
                        Amount Subtotal:
                      </Typography>
                      <Typography variant='body2'>€{(stripeSessionData.amount_subtotal / 100).toFixed(2)}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant='body2' className='text-gray-600'>
                        Currency:
                      </Typography>
                      <Typography variant='body2'>{stripeSessionData.currency?.toUpperCase()}</Typography>
                    </Grid>
                  </Grid>
                </Box>

                {/* Customer Details */}
                {stripeSessionData.customer_details && (
                  <Box>
                    <Typography variant='subtitle1' className='font-semibold mb-2 text-purple-600'>
                      Customer Details
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant='body2' className='text-gray-600'>
                          Name:
                        </Typography>
                        <Typography variant='body2'>{stripeSessionData.customer_details.name || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant='body2' className='text-gray-600'>
                          Email:
                        </Typography>
                        <Typography variant='body2'>{stripeSessionData.customer_details.email || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant='body2' className='text-gray-600'>
                          Phone:
                        </Typography>
                        <Typography variant='body2'>{stripeSessionData.customer_details.phone || 'N/A'}</Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant='body2' className='text-gray-600'>
                          Tax Exempt:
                        </Typography>
                        <Typography variant='body2'>
                          {stripeSessionData.customer_details.tax_exempt || 'N/A'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                )}

                {/* Metadata */}
                {stripeSessionData.metadata && Object.keys(stripeSessionData.metadata).length > 0 && (
                  <Box>
                    <Typography variant='subtitle1' className='font-semibold mb-2 text-orange-600'>
                      Metadata
                    </Typography>
                    <Grid container spacing={2}>
                      {Object.entries(stripeSessionData.metadata).map(([key, value]) => (
                        <Grid item xs={12} sm={6} key={key}>
                          <Typography variant='body2' className='text-gray-600'>
                            {key}:
                          </Typography>
                          <Typography variant='body2' className='font-mono text-sm'>
                            {value}
                          </Typography>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                )}

                {/* Payment Method Types */}
                {stripeSessionData.payment_method_types && (
                  <Box>
                    <Typography variant='subtitle1' className='font-semibold mb-2 text-indigo-600'>
                      Payment Method Types
                    </Typography>
                    <Box className='flex flex-wrap gap-2'>
                      {stripeSessionData.payment_method_types.map((method, index) => (
                        <Chip key={index} label={method} variant='outlined' size='small' />
                      ))}
                    </Box>
                  </Box>
                )}

                {/* Full JSON Data (Collapsible) */}
                <Box>
                  <Typography variant='subtitle1' className='font-semibold mb-2 text-red-600'>
                    Complete JSON Data
                  </Typography>
                  <Box
                    className='bg-gray-100 p-4 rounded max-h-96 overflow-auto border'
                    style={{ fontFamily: 'monospace', fontSize: '12px' }}
                  >
                    <pre>{JSON.stringify(stripeSessionData, null, 2)}</pre>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <Card className='shadow-lg'>
          <CardContent className='p-6'>
            <Typography variant='h6' className='font-semibold mb-4'>
              What&apos;s Next?
            </Typography>

            <Box className='space-y-3'>
              <Alert severity='info' className='mb-4'>
                <Typography variant='body2'>
                  <strong>Order Confirmation:</strong> You will receive an email confirmation shortly with your order
                  details.
                </Typography>
              </Alert>

              <Alert severity='info'>
                <Typography variant='body2'>
                  <strong>Delivery Updates:</strong> We&apos;ll send you updates about your order status and delivery.
                </Typography>
              </Alert>
            </Box>

            <Box className='flex flex-col sm:flex-row gap-3 mt-6'>
              <Button
                variant='contained'
                color='primary'
                onClick={handleContinueShopping}
                className='flex-1'
                startIcon={<i className='ri-shopping-bag-line'></i>}
              >
                Continue Shopping
              </Button>

              <Button
                variant='outlined'
                onClick={handleViewOrders}
                className='flex-1'
                startIcon={<i className='ri-file-list-line'></i>}
              >
                View My Orders
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}

export default CheckoutSuccess
