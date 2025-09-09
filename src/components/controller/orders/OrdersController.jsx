'use client'

import React, { useState, useEffect, useCallback } from 'react'

import axios from 'axios'

import { Box, Typography, Paper, Divider } from '@mui/material'

import { formatDistance, calculateDistance } from '@/utils/distanceCalculator'
import PageController from '@/components/controller/PageController'
import Loader from '@/components/loader'

// Enhanced view component for orders with more details
const OrdersView = ({ userData, orders, loading, onRefresh }) => {
  const getStatusColor = status => {
    switch (status) {
      case 'delivered':
        return 'success'
      case 'out_for_delivery':
        return 'info'
      case 'processing':
        return 'warning'
      case 'pending':
        return 'default'
      case 'cancelled':
      case 'rejected':
        return 'error'
      default:
        return 'default'
    }
  }

  const getStatusLabel = status => {
    switch (status) {
      case 'pending':
        return 'Pending'
      case 'processing':
        return 'Processing'
      case 'out_for_delivery':
        return 'Out for Delivery'
      case 'delivered':
        return 'Delivered'
      case 'cancelled':
        return 'Cancelled'
      case 'rejected':
        return 'Rejected'
      default:
        return 'Unknown'
    }
  }

  return (
    <Paper sx={{ padding: 4, marginTop: 2 }}>
      <Typography variant='h4' className='font-semibold text-deligo-600 mb-4'>
        My Orders
      </Typography>
      <Divider sx={{ marginY: 2 }} />

      {loading ? (
        <Box className='flex justify-center items-center min-h-[200px]'>
          <Loader />
        </Box>
      ) : orders.length > 0 ? (
        <Box>
          <Typography variant='body1' color='text.secondary' className='mb-4'>
            {orders.length} order{orders.length !== 1 ? 's' : ''} found
          </Typography>
          {orders.map(order => (
            <Box key={order.id} className='mb-6 p-4 border rounded-lg bg-white shadow-sm'>
              {/* Order Header */}
              <Box className='flex justify-between items-start mb-3'>
                <Box>
                  <Typography variant='h6' className='font-semibold'>
                    Order #{order.orderNumber}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {order.storeName} • {order.distance}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {order.orderDate.toLocaleDateString()} at {order.orderTime}
                  </Typography>
                </Box>
                <Box className='text-right'>
                  <Typography
                    variant='body2'
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      getStatusColor(order.status) === 'success'
                        ? 'bg-green-100 text-green-800'
                        : getStatusColor(order.status) === 'info'
                          ? 'bg-blue-100 text-blue-800'
                          : getStatusColor(order.status) === 'warning'
                            ? 'bg-yellow-100 text-yellow-800'
                            : getStatusColor(order.status) === 'error'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {getStatusLabel(order.status)}
                  </Typography>
                  <Typography variant='h6' className='font-semibold mt-1'>
                    ${order.total}
                  </Typography>
                </Box>
              </Box>

              {/* Order Items */}
              {order.items && order.items.length > 0 && (
                <Box className='mb-3'>
                  <Typography variant='body2' className='font-medium mb-2'>
                    Items ({order.items.length}):
                  </Typography>
                  <Box className='space-y-1'>
                    {order.items.slice(0, 3).map((item, index) => (
                      <Typography key={index} variant='body2' color='text.secondary'>
                        {item.quantity}x {item.name} - ${item.totalPrice}
                      </Typography>
                    ))}
                    {order.items.length > 3 && (
                      <Typography variant='body2' color='text.secondary'>
                        +{order.items.length - 3} more items
                      </Typography>
                    )}
                  </Box>
                </Box>
              )}

              {/* Order Details */}
              <Box className='grid grid-cols-1 md:grid-cols-3 gap-4 text-sm'>
                <Box>
                  <Typography variant='body2' className='font-medium'>
                    Payment Method:
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {order.paymentMethod}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant='body2' className='font-medium'>
                    Delivery Time:
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {order.deliveryTime}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant='body2' className='font-medium'>
                    Store Info:
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {order.deliveryInfo}
                  </Typography>
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        <Box className='text-center py-8'>
          <Typography variant='h6' color='text.secondary' className='mb-2'>
            No orders found
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Start shopping to see your orders here!
          </Typography>
        </Box>
      )}
    </Paper>
  )
}

// Custom Guest View for Orders page
const OrdersGuestView = () => (
  <Box className='text-center py-8'>
    <Typography variant='h4' className='mb-4'>
      Your Orders
    </Typography>
    <Typography variant='body1' color='text.secondary' className='mb-6'>
      Sign in to view your order history and track your purchases.
    </Typography>
  </Box>
)

// Main content component that handles the authenticated user logic
const OrdersContent = ({ userData, userId, isLoggedIn }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)

  // Fetch orders function using your existing API logic
  const fetchOrders = useCallback(
    async userIdParam => {
      if (!userIdParam) return

      try {
        setLoading(true)

        // Get user location data
        let userLatitude = null
        let userLongitude = null

        if (userData?.userLatitude && userData?.userLongitude) {
          userLatitude = parseFloat(userData.userLatitude)
          userLongitude = parseFloat(userData.userLongitude)
        }

        const response = await axios.post(
          '/api/order/view-order',
          {
            user_id: userIdParam
          },
          {
            headers: { 'Content-Type': 'application/json' }
          }
        )

        console.log('Orders API Response:', response.data)

        const result = response.data

        if (result.status == 200 && Array.isArray(result.orders)) {
          // Map API data using your existing mapping logic
          const mapped = result.orders.map(order => {
            // Calculate distance if both user and vendor coordinates are available
            let distanceText = 'Distance N/A'
            let distanceReason = ''

            if (!userLatitude || !userLongitude) {
              distanceText = 'Distance N/A'
              distanceReason = 'User location not available'
            } else if (!order.latitude || !order.longitude) {
              distanceText = 'Distance N/A'
              distanceReason = 'Store location not set'
            } else {
              const distance = calculateDistance(
                userLatitude,
                userLongitude,
                parseFloat(order.latitude),
                parseFloat(order.longitude)
              )

              if (distance !== null) {
                distanceText = formatDistance(distance)
                distanceReason = ''
              } else {
                distanceText = 'Distance N/A'
                distanceReason = 'Calculation error'
              }
            }

            return {
              id: order.oid,
              orderNumber: order.oid,
              storeName: order.company_name || 'Store',
              vendorId: order.vendor_id,
              rating: order.rating || 4.5,
              reviewCount: '1k+',
              distance: distanceReason ? `${distanceText} (${distanceReason})` : distanceText,
              deliveryInfo: order.is_online
                ? `Open: ${order.shop_open_time || 'N/A'} - ${order.shop_close_time || 'N/A'}`
                : 'Currently Closed',
              storeImage: order.shop_logo || '/asset/shop.png',
              orderId: order.oid,
              orderDate: order.paid_at && !isNaN(new Date(order.paid_at)) ? new Date(order.paid_at) : new Date(),
              orderTime:
                order.paid_at && !isNaN(new Date(order.paid_at))
                  ? new Date(order.paid_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : 'N/A',
              deliveryTime: order.shipped_at || 'Not shipped yet',
              paymentMethod: order.payment_mode || 'N/A',
              shippingAddress: order.shipping_address || 'N/A',
              billingAddress: order.billing_address || 'N/A',
              orderNotes: order.order_notes || '',
              couponCode: order.coupon_code || '',
              discountAmount: order.discount_amount || 0,
              shippingCharge: order.shipping_charge || 0,
              taxAmount: order.tax_amount || 0,
              status:
                order.status == 1
                  ? 'pending'
                  : order.status == 2
                    ? 'processing'
                    : order.status == 3
                      ? 'out_for_delivery'
                      : order.status == 4
                        ? 'delivered'
                        : order.status == 5
                          ? 'cancelled'
                          : order.status == 6
                            ? 'rejected'
                            : 'unknown',
              total: order.total_amount,
              subTotal: order.sub_total || order.total_amount,
              items: Array.isArray(order.items)
                ? order.items
                    .filter(item => item.product_id !== null)
                    .map(item => ({
                      productId: item.product_id,
                      name: item.product_name,
                      sku: item.sku,
                      quantity: item.quantity,
                      unitPrice: item.unit_price,
                      totalPrice: item.total_price,
                      vendorId: item.vendor_id
                    }))
                : []
            }
          })

          setOrders(mapped)
        } else {
          setOrders([])
        }
      } catch (error) {
        console.error('Error fetching orders:', error)
        setOrders([])
      } finally {
        setLoading(false)
      }
    },
    [userData]
  )

  // Fetch orders when userId changes
  useEffect(() => {
    if (userId && isLoggedIn) {
      fetchOrders(userId)
    }
  }, [userId, isLoggedIn, fetchOrders])

  return <OrdersView userData={userData} orders={orders} loading={loading} onRefresh={() => fetchOrders(userId)} />
}

const OrdersController = () => {
  return (
    <PageController
      requireAuth={true}
      guestView={OrdersGuestView}
      guestRedirectMessage='Please sign in to view your order history'
      pageName='Orders'
    >
      {props => <OrdersContent {...props} />}
    </PageController>
  )
}

export default OrdersController
