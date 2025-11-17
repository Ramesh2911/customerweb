import React, { useState, useMemo } from 'react'

import Link from 'next/link'

import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Divider,
  Avatar,
  Grid,
  Rating,
  Collapse,
  IconButton,
  Pagination,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material'

// const orderData = [
//   {
//     storeName: 'Highway Supermarket',
//     vendorId: 'highway-001',
//     rating: 4.8,
//     reviewCount: '2k+',
//     distance: '1.5 mi',
//     deliveryInfo: '$0 delivery fee by 12:10 AM',
//     storeImage: '/images/store-img1.png',
//     orderId: 'ORD-2025-001',
//     orderDate: '2025-08-13',
//     deliveryTime: '12:30 PM',
//     status: 'delivered',
//     total: 45.99,
//     items: [
//       { name: 'Banana (each)', quantity: 6, price: 2.99 },
//       { name: 'Organic Bananas (bunch)', quantity: 2, price: 5.99 },
//       { name: 'Plantain Banana (each)', quantity: 3, price: 3.5 }
//     ]
//   },
//   {
//     storeName: 'ABCD Fresh Market',
//     vendorId: 'abcd-store-002',
//     rating: 4.5,
//     reviewCount: '1.2k+',
//     distance: '2.1 mi',
//     deliveryInfo: '$1.99 delivery fee by 1:00 PM',
//     storeImage: '/images/store-img2.png',
//     orderId: 'ORD-2025-002',
//     orderDate: '2025-08-12',
//     deliveryTime: '2:15 PM',
//     status: 'in_progress',
//     total: 32.5,
//     items: [
//       { name: 'Manzano Banana (each)', quantity: 4, price: 4.99 },
//       { name: 'Organic Apple Banana', quantity: 2, price: 6.75 }
//     ]
//   }
// ]

const getStatusColor = status => {
  switch (status) {
    case 'rejected':
      return '#F44336'
    case 'out_for_delivery':
      return '#83183d'
    case 'delivered':
      return '#4CAF50'
    case 'in_progress':
      return '#FF9800'
    case 'cancelled':
      return '#F44336'
    default:
      return '#757575'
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

const getStatusIcon = status => {
  switch (status) {
    case 'delivered':
      return <i className='ri-checkbox-circle-line text-white text-md mr-1' />
    case 'pending':
      return <i className='ri-time-line text-white text-md mr-1 animate-pulse' />
    case 'processing':
      return <i className='ri-loader-2-line text-white text-md mr-1 animate-spin' />
    case 'out_for_delivery':
      return <i className='ri-truck-line text-white text-md mr-1 animate-bounce' />
    case 'cancelled':
    case 'rejected':
      return <i className='ri-close-circle-line text-white text-md mr-1' />
    default:
      return <i className='ri-question-line text-white text-md mr-1' />
  }
}

export default function StoreOrderMerged({ orderData }) {
  const [expandedOrders, setExpandedOrders] = useState({})
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedMonth, setSelectedMonth] = useState('')
  const [selectedYear, setSelectedYear] = useState('')
  const itemsPerPage = 6

  const toggleOrderExpansion = orderId => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }))
  }

  // Get unique months and years from order data
  const availableMonthsYears = useMemo(() => {
    const monthsYears = new Set()

    orderData.forEach(order => {
      const date = new Date(order.orderDate)
      const year = date.getFullYear()
      const month = date.getMonth() + 1 // getMonth() returns 0-11

      monthsYears.add(`${year}-${month.toString().padStart(2, '0')}`)
    })

    return Array.from(monthsYears).sort().reverse()
  }, [orderData])

  // Filter orders based on selected month/year
  const filteredOrders = useMemo(() => {
    if (!selectedMonth && !selectedYear) return orderData

    return orderData.filter(order => {
      const date = new Date(order.orderDate)
      const year = date.getFullYear()
      const month = date.getMonth() + 1

      if (selectedMonth && selectedYear) {
        const [filterYear, filterMonth] = selectedMonth.split('-').map(Number)

        return year === filterYear && month === filterMonth
      }

      if (selectedYear) {
        return year === parseInt(selectedYear)
      }

      return true
    })
  }, [orderData, selectedMonth, selectedYear])

  // Paginate filtered orders
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage

    return filteredOrders.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredOrders, currentPage, itemsPerPage])

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage)

  const handlePageChange = (event, value) => {
    setCurrentPage(value)
  }

  const handleMonthYearChange = value => {
    setSelectedMonth(value)
    setSelectedYear('')
    setCurrentPage(1)
  }

  const handleYearChange = value => {
    setSelectedYear(value)
    setSelectedMonth('')
    setCurrentPage(1)
  }

  // Get unique years for year filter
  const availableYears = useMemo(() => {
    const years = new Set()

    orderData.forEach(order => {
      const year = new Date(order.orderDate).getFullYear()

      years.add(year)
    })

    return Array.from(years).sort().reverse()
  }, [orderData])

  return (
    <Box sx={{ p: 3 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant='h4' fontWeight='bold' className='text-gray-800 dark:text-gray-200 font-semibold'>
              My Orders
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <FormControl size='small' style={{ minWidth: 180 }}>
                <InputLabel>Filter by Month</InputLabel>
                <Select
                  value={selectedMonth}
                  label='Filter by Month'
                  onChange={e => handleMonthYearChange(e.target.value)}
                >
                  <MenuItem value=''>All Months</MenuItem>
                  {availableMonthsYears.map(monthYear => {
                    const [year, month] = monthYear.split('-')
                    const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long' })

                    return (
                      <MenuItem key={monthYear} value={monthYear}>
                        {monthName} {year}
                      </MenuItem>
                    )
                  })}
                </Select>
              </FormControl>

              <FormControl size='small' style={{ minWidth: 180 }}>
                <InputLabel>Filter by Year</InputLabel>
                <Select value={selectedYear} label='Filter by Year' onChange={e => handleYearChange(e.target.value)}>
                  <MenuItem value=''>All Years</MenuItem>
                  {availableYears.map(year => (
                    <MenuItem key={year} value={year.toString()}>
                      {year}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>
          <Divider sx={{ my: 2 }} />
        </Grid>

        {paginatedOrders.length === 0 ? (
          <Grid item xs={12}>
            <i className='ri-inbox-unarchive-line text-gray-400' style={{ fontSize: 80 }} />
            <Typography variant='body1' className='text-center py-8'>
              No orders found.
            </Typography>
          </Grid>
        ) : (
          <>
            {paginatedOrders.map((store, idx) => (
              <Grid item xs={12} md={6} key={idx}>
                <Card
                  sx={{
                    borderRadius: 2,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    '&:hover': { boxShadow: '0 6px 20px rgba(0,0,0,0.1)' },
                    transition: 'box-shadow 0.3s ease'
                  }}
                >
                  <CardContent>
                    {/* Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Avatar src={store.storeImage} sx={{ width: 56, height: 56 }} />
                        <Box>
                          <Typography
                            variant='h6'
                            sx={{ fontWeight: 600 }}
                            className='text-gray-800 dark:text-gray-200 font-semibold'
                          >
                            {store.storeName}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Rating value={store.rating} precision={0.1} readOnly size='small' />
                            <Typography variant='body2' className='text-gray-800 dark:text-gray-200 font-semibold'>
                              {store.rating} ({store.reviewCount})
                            </Typography>
                            <Typography variant='body2' className='text-gray-800 dark:text-gray-200 font-semibold'>
                              • {store.distance}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Chip
                        label={
                          <>
                            <span className='flex items-center justify-between'>
                              {getStatusIcon(store.status)}
                              {getStatusLabel(store.status)}
                            </span>
                          </>
                        }
                        sx={{
                          backgroundColor: getStatusColor(store.status),
                          color: 'white',
                          fontWeight: 600,
                          ...(store.status === 'processing' && {
                            animation: 'pulse 2s infinite',
                            '@keyframes pulse': {
                              '0%, 100%': { opacity: 1 },
                              '50%': { opacity: 0.7 }
                            }
                          }),
                          ...(store.status === 'out_for_delivery' && {
                            background: `linear-gradient(-45deg, ${getStatusColor(store.status)}, ${getStatusColor(store.status)}aa, ${getStatusColor(store.status)})`,
                            backgroundSize: '400% 400%',
                            animation: 'gradient 3s ease infinite',
                            '@keyframes gradient': {
                              '0%': { backgroundPosition: '0% 50%' },
                              '50%': { backgroundPosition: '100% 50%' },
                              '100%': { backgroundPosition: '0% 50%' }
                            }
                          }),
                          ...(store.status === 'pending' && {
                            animation: 'glow 2s ease-in-out infinite alternate',
                            '@keyframes glow': {
                              from: {
                                backgroundColor: getStatusColor(store.status),
                                boxShadow: `0 0 5px ${getStatusColor(store.status)}55`
                              },
                              to: {
                                backgroundColor: getStatusColor(store.status)
                              }
                            }
                          })
                        }}
                      />
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    {/* Delivery & Order Info */}
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant='body2' className='text-gray-800 dark:text-gray-200 font-semibold'>
                          Order ID
                        </Typography>
                        <Typography variant='body1' sx={{ fontWeight: 500 }}>
                          {store.orderId}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant='body2' className='text-gray-800 dark:text-gray-200 font-semibold'>
                          Order Date
                        </Typography>
                        <Typography variant='body1' sx={{ fontWeight: 500 }}>
                          {new Date(store.orderDate).toLocaleDateString()}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant='body2' className='text-gray-800 dark:text-gray-200 font-semibold'>
                          Order Time
                        </Typography>
                        <Typography variant='body1' sx={{ fontWeight: 500 }}>
                          {store.orderTime}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant='body2' className='text-gray-800 dark:text-gray-200 font-semibold'>
                          Delivery Time
                        </Typography>
                        <Typography variant='body1' sx={{ fontWeight: 500 }}>
                          {store.deliveryTime}
                        </Typography>
                      </Grid>
                      <Grid item xs={12}>
                        <Typography variant='body2' className='text-gray-800 dark:text-gray-200 font-semibold'>
                          Delivery Info
                        </Typography>
                        <Typography variant='body1' sx={{ fontWeight: 500 }}>
                          {store.deliveryInfo}
                        </Typography>
                      </Grid>
                    </Grid>

                    {/* Items Ordered */}
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant='body2' className='text-gray-800 dark:text-gray-200 font-semibold'>
                          Items Ordered ({store.items.length})
                        </Typography>
                        {store.items.length > 3 && (
                          <IconButton size='small' onClick={() => toggleOrderExpansion(store.orderId)} sx={{ p: 0.5 }}>
                            <i className={`ri-arrow-${expandedOrders[store.orderId] ? 'up' : 'down'}-s-line`} />
                          </IconButton>
                        )}
                      </Box>

                      {/* Show first 3 items */}
                      {store.items.slice(0, 3).map((item, index) => (
                        <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                          <Box>
                            <Typography variant='body2'>
                              {item.quantity}x {item.name}
                            </Typography>
                            {item.sku && (
                              <Typography variant='caption' color='text.secondary'>
                                SKU: {item.sku}
                              </Typography>
                            )}
                          </Box>
                          <Box sx={{ textAlign: 'right' }}>
                            {item.unitPrice && (
                              <Typography variant='body2' sx={{ fontWeight: 500 }}>
                                €{parseFloat(item.unitPrice).toFixed(2)} each
                              </Typography>
                            )}
                            <Typography variant='body2' sx={{ fontWeight: 600 }}>
                              €
                              {item.totalPrice
                                ? parseFloat(item.totalPrice).toFixed(2)
                                : (parseFloat(item.unitPrice || 0) * parseInt(item.quantity || 1)).toFixed(2)}
                            </Typography>
                            {item.discount > 0 && (
                              <Typography variant='caption' color='success.main'>
                                (-€{parseFloat(item.discount).toFixed(2)} discount)
                              </Typography>
                            )}
                            {item.taxAmount > 0 && (
                              <Typography variant='caption' color='text.secondary'>
                                (+€{parseFloat(item.taxAmount).toFixed(2)} tax)
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      ))}

                      {/* Expandable section for remaining items */}
                      <Collapse in={expandedOrders[store.orderId]} timeout='auto' unmountOnExit>
                        {store.items.slice(3).map((item, index) => (
                          <Box key={index + 3} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                            <Box>
                              <Typography variant='body2'>
                                {item.quantity}x {item.name}
                              </Typography>
                              {item.sku && (
                                <Typography variant='caption' color='text.secondary'>
                                  SKU: {item.sku}
                                </Typography>
                              )}
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                              {item.unitPrice && (
                                <Typography variant='body2' sx={{ fontWeight: 500 }}>
                                  €{parseFloat(item.unitPrice).toFixed(2)} each
                                </Typography>
                              )}
                              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                                €
                                {item.totalPrice
                                  ? parseFloat(item.totalPrice).toFixed(2)
                                  : (parseFloat(item.unitPrice || 0) * parseInt(item.quantity || 1)).toFixed(2)}
                              </Typography>
                              {item.discount > 0 && (
                                <Typography variant='caption' color='success.main'>
                                  (-€{parseFloat(item.discount).toFixed(2)} discount)
                                </Typography>
                              )}
                              {item.taxAmount > 0 && (
                                <Typography variant='caption' color='text.secondary'>
                                  (+€{parseFloat(item.taxAmount).toFixed(2)} tax)
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        ))}
                      </Collapse>

                      {store.items.length > 3 && !expandedOrders[store.orderId] && (
                        <Typography
                          variant='body2'
                          color='primary'
                          sx={{ cursor: 'pointer' }}
                          onClick={() => toggleOrderExpansion(store.orderId)}
                        >
                          + {store.items.length - 3} more items
                        </Typography>
                      )}
                    </Box>

                    {/* Order Summary */}
                    <Box sx={{ mb: 2, p: 2, borderRadius: 1 }}>
                      <Typography
                        variant='body2'
                        sx={{ mb: 1 }}
                        className='text-gray-800 dark:text-gray-200 font-semibold'
                      >
                        Order Summary
                      </Typography>

                      {(() => {
                        // Calculate subtotal from items if not provided
                        const calculatedSubtotal = store.items.reduce((total, item) => {
                          const itemTotal = item.totalPrice || item.unitPrice * item.quantity || 0

                          return total + itemTotal
                        }, 0)

                        const subTotal = store.subTotal || calculatedSubtotal
                        const discountAmount = store.discountAmount || 0
                        const shippingCharge = store.shippingCharge || store.deliveryFee || 0
                        const taxAmount = store.taxAmount || 0

                        // Calculate final total
                        const calculatedTotal = subTotal - discountAmount + shippingCharge + taxAmount
                        const finalTotal = store.total || calculatedTotal

                        return (
                          <>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.25 }}>
                              <Typography variant='body2'>Subtotal:</Typography>
                              <Typography variant='body2'>€{subTotal.toFixed(2)}</Typography>
                            </Box>

                            {discountAmount > 0 && (
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.25 }}>
                                <Typography variant='body2' color='success.main'>
                                  Discount {store.couponCode ? `(${store.couponCode})` : ''}:
                                </Typography>
                                <Typography variant='body2' color='success.main'>
                                  -€{discountAmount.toFixed(2)}
                                </Typography>
                              </Box>
                            )}

                            {shippingCharge > 0 && (
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.25 }}>
                                <Typography variant='body2'>Shipping:</Typography>
                                <Typography variant='body2'>€{shippingCharge.toFixed(2)}</Typography>
                              </Box>
                            )}

                            {taxAmount > 0 && (
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.25 }}>
                                <Typography variant='body2'>Tax:</Typography>
                                <Typography variant='body2'>€{taxAmount.toFixed(2)}</Typography>
                              </Box>
                            )}

                            <Divider sx={{ my: 1 }} />

                            <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.25 }}>
                              <Typography variant='h6' sx={{ fontWeight: 600 }}>
                                Total:
                              </Typography>
                              <Typography variant='h6' sx={{ fontWeight: 600, color: '#D32F2F' }}>
                                €{finalTotal.toFixed(2)}
                              </Typography>
                            </Box>

                            {/* Show calculation debug info if there's a mismatch */}
                            {/* {Math.abs(finalTotal - calculatedTotal) > 0.01 && (
                          <Box sx={{ mt: 1, p: 1, backgroundColor: '#fff3cd', borderRadius: 0.5 }}>
                            <Typography variant='caption' color='warning.main'>
                              ⚠️ Total mismatch: Provided €{finalTotal.toFixed(2)}, Calculated €
                              {calculatedTotal.toFixed(2)}
                            </Typography>
                          </Box>
                        )} */}
                          </>
                        )
                      })()}
                    </Box>

                    {/* Additional Order Details */}
                    <Collapse in={expandedOrders[store.orderId]} timeout='auto' unmountOnExit>
                      <Box sx={{ mb: 2, p: 2, borderRadius: 1 }} className='bg-gray-100 dark:bg-gray-800'>
                        <Typography
                          variant='body2'
                          sx={{ mb: 1 }}
                          className='text-gray-800 dark:text-gray-200 font-semibold'
                        >
                          Additional Details
                        </Typography>

                        {store.paymentMethod && (
                          <Box sx={{ mb: 1 }}>
                            <Typography variant='caption' className='text-gray-800 dark:text-gray-200 font-semibold'>
                              Payment Method:
                            </Typography>
                            <Typography variant='body2'>{store.paymentMethod}</Typography>
                          </Box>
                        )}

                        {store.shippingAddress && (
                          <Box sx={{ mb: 1 }}>
                            <Typography variant='caption' className='text-gray-800 dark:text-gray-200 font-semibold'>
                              Shipping Address:
                            </Typography>
                            <Typography variant='body2'>{store.shippingAddress}</Typography>
                          </Box>
                        )}

                        {store.orderNotes && (
                          <Box sx={{ mb: 1 }}>
                            <Typography variant='caption' className='text-gray-800 dark:text-gray-200 font-semibold'>
                              Order Notes:
                            </Typography>
                            <Typography variant='body2'>{store.orderNotes}</Typography>
                          </Box>
                        )}
                      </Box>
                    </Collapse>

                    {/* Action Buttons */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                      <IconButton
                        size='small'
                        onClick={() => toggleOrderExpansion(store.orderId)}
                        sx={{
                          border: '1px solid #e0e0e0',
                          borderRadius: 1,
                          px: 1
                        }}
                      >
                        <i className={`ri-arrow-${expandedOrders[store.orderId] ? 'up' : 'down'}-s-line`} />
                        <Typography variant='caption' sx={{ ml: 0.5 }}>
                          {expandedOrders[store.orderId] ? 'Less' : 'More'} Details
                        </Typography>
                      </IconButton>

                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {(() => {
                          const vendorIdToEncode = store.vendorId || store.id || idx.toString()

                          const encodedVendorId = btoa(vendorIdToEncode)
                            .replace(/\+/g, '-')
                            .replace(/\//g, '_')
                            .replace(/=/g, '')

                          const storeSlug = `${store.storeName}-${encodedVendorId}`

                          return (
                            <Link href={`/store/${storeSlug}`} passHref>
                              <Button size='small' variant='outlined' sx={{ textTransform: 'none' }}>
                                View Store
                              </Button>
                            </Link>
                          )
                        })()}
                        {/* <Button size='small' variant='outlined' sx={{ textTransform: 'none' }}>
                      View Order
                    </Button> */}
                        {store.status === 'delivered' && (
                          <Button
                            size='small'
                            variant='contained'
                            sx={{
                              textTransform: 'none',
                              background: 'linear-gradient(90deg, #FF6F00, #FF8F00)',
                              '&:hover': { background: 'linear-gradient(90deg, #E65100, #FF6F00)' }
                            }}
                          >
                            Reorder
                          </Button>
                        )}
                        {(store.status === 'processing' || store.status === 'out_for_delivery') && (
                          <Button
                            size='small'
                            variant='contained'
                            sx={{
                              textTransform: 'none',
                              backgroundColor: '#83183d',
                              '&:hover': { backgroundColor: '#1976D2' }
                            }}
                          >
                            Track Order
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </>
        )}

        {/* Pagination */}
        {filteredOrders.length > itemsPerPage && (
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                color='primary'
                size='large'
                showFirstButton
                showLastButton
              />
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  )
}
