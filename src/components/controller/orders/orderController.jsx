'use client'

import React, { useEffect, useState } from 'react'

import axios from 'axios'
import { Skeleton, Stack, Card, CardContent, Box } from '@mui/material'

import { formatDistance, calculateDistance } from '@/utils/distanceCalculator'
import OrderView from '@/views/orders/orderView'
import PageController from '@/components/controller/PageController'
import rating from '@/@core/theme/overrides/rating'

// Loading component with skeleton cards
const OrdersLoader = () => (
  <Box sx={{ p: 2 }}>
    <Box spacing={3} className=' flex justify-between'>
      {/* First skeleton card */}
      <Card className='flex-1 mr-2'>
        <CardContent>
          <Box spacing={2}>
            {/* Store name and rating */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Skeleton variant='circular' width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant='text' sx={{ fontSize: '1.2rem', width: '60%' }} />
                <Skeleton variant='text' sx={{ fontSize: '0.9rem', width: '40%' }} />
              </Box>
            </Box>
            {/* Order details */}
            <Skeleton variant='rectangular' width='100%' height={100} />
            {/* Action buttons */}
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }} className='mt-2'>
              <Skeleton variant='rounded' width={100} height={35} />
              <Skeleton variant='rounded' width={120} height={35} />
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Second skeleton card */}
      <Card className='flex-1 ml-2'>
        <CardContent>
          <Box spacing={2}>
            {/* Store name and rating */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Skeleton variant='circular' width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant='text' sx={{ fontSize: '1.2rem', width: '50%' }} />
                <Skeleton variant='text' sx={{ fontSize: '0.9rem', width: '35%' }} />
              </Box>
            </Box>
            {/* Order details */}
            <Skeleton variant='rectangular' width='100%' height={100} />
            {/* Action buttons */}
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }} className='mt-2'>
              <Skeleton variant='rounded' width={100} height={35} />
              <Skeleton variant='rounded' width={120} height={35} />
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  </Box>
)

// Content component that handles the order fetching logic
const StoreOrderContent = ({ userData, userId, isLoggedIn }) => {
  const [orderData, setOrderData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrders() {
      if (!userId) {
        setLoading(false)

        return
      }

      setLoading(true)

      // Get user location from userData passed by PageController
      let userLatitude = null
      let userLongitude = null

      if (userData?.userLatitude && userData?.userLongitude) {
        userLatitude = parseFloat(userData.userLatitude)
        userLongitude = parseFloat(userData.userLongitude)
      }

      try {
        const response = await axios.post(
          '/api/order/view-order',
          {
            user_id: userId
          },
          {
            headers: { 'Content-Type': 'application/json' }
          }
        )

        console.log('API Response:', response)
        console.log('Response Data:', response.data)

        const result = response.data

        if (result.status == 200 && Array.isArray(result.orders)) {
          // Map API data to OrderView format based on actual API response
          const mapped = result.orders.map(order => {
            // Calculate distance if both user and vendor coordinates are available
            let distanceText = 'Distance N/A'
            let distanceReason = ''

            // Check for specific reasons why distance might be unavailable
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

            // Add debug information to console
            // console.log(`Order ${order.oid}:`, {
            //   userLat: userLatitude,
            //   userLng: userLongitude,
            //   storeLat: order.latitude,
            //   storeLng: order.longitude,
            //   distance: distanceText,
            //   reason: distanceReason || 'Distance calculated successfully'
            // })

            return {
              storeName: order.company_name || 'Store',
              vendorId: order.vendor_id,
              rating: order.rating || 'N/A',
              ratingCount: order.rating_user || '0', // Fallback to '0' if not available
              //reviewCount: '1k+', // Static since not in API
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

          setOrderData(mapped)
        }
      } catch (error) {
        console.error('Error fetching orders:', error)
      } finally {
        setLoading(false)
      }
    }

    if (userId && isLoggedIn) {
      fetchOrders()
    } else {
      setLoading(false)
    }
  }, [userId, isLoggedIn, userData])

  // Show loader while fetching orders
  if (loading) {
    return <OrdersLoader />
  }

  return <OrderView orderData={orderData} />
}

// Guest view for orders
const OrdersGuestView = () => (
  <div className='text-center py-8'>
    <h2 className='text-2xl font-bold mb-4'>Your Orders</h2>
    <p className='text-gray-600 mb-6'>Sign in to view your order history and track your purchases.</p>
  </div>
)

// Main controller component using PageController
export default function StoreOrderMerged() {
  return (
    <PageController
      requireAuth={true}
      guestView={OrdersGuestView}
      guestRedirectMessage='Please sign in to view your order history'
      pageName='StoreOrders'
    >
      {props => <StoreOrderContent {...props} />}
    </PageController>
  )
}
