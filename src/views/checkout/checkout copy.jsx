'use client'

import React, { useState } from 'react'

import { useRouter } from 'next/navigation'

import axios from 'axios'

import Slider from 'react-slick'

import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'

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
  IconButton
} from '@mui/material'

import { getDistanceInfo } from '@/utils/distanceCalculator'
import { useCart } from '@/hooks/useCart'

// Custom arrow components for address slider
function AddressNextArrow({ className, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      variant='text'
      className={`${className} !absolute !z-10 !right-[-15px] !top-1/2 !transform !-translate-y-1/2 text-deligo-100 hover:text-deligo-800  !rounded-full !w-8 !h-8 bg-deligo-600 p-0`}
      size='small'
    >
      {/* <i className='ri-arrow-right-s-line text-sm' /> */}
    </IconButton>
  )
}

function AddressPrevArrow({ className, onClick }) {
  return (
    <IconButton
      onClick={onClick}
      variant='text'
      className={`${className} !absolute !z-10 !left-[-15px] !top-1/2 !transform !-translate-y-1/2 text-deligo-100 hover:text-deligo-800  !rounded-full !w-8 !h-8 mr-2 bg-deligo-600 p-0`}
      size='small'
    >
      {/* <i className='ri-arrow-left-s-line text-sm' /> */}
    </IconButton>
  )
}

const CheckoutPage = ({
  userData,
  productDetails,
  homeAddress,
  allAddresses = [],
  vendorData,
  checkoutSummary,
  onClose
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

  const router = useRouter()
  const { updateCartCount } = useCart()

  // Update selected address when addresses are loaded
  React.useEffect(() => {
    if (allAddresses && allAddresses.length > 0) {
      // Find the first active address or default to first address
      const activeAddress = allAddresses.find(addr => addr.isActive) || allAddresses[0]

      setSelectedAddress(activeAddress.id?.toString() || '1')
    } else if (homeAddress?.id) {
      setSelectedAddress(homeAddress.id.toString())
    }
  }, [allAddresses, homeAddress])

  // Slider settings for addresses
  const addressSliderSettings = {
    dots: false,
    arrows: true,
    infinite: false,
    speed: 500,
    slidesToShow: 2,
    slidesToScroll: 1,
    nextArrow: <AddressNextArrow />,
    prevArrow: <AddressPrevArrow />,
    responsive: [{ breakpoint: 768, settings: { slidesToShow: 1 } }]
  }

  // Helper function to get address type color
  const getAddressTypeColor = type => {
    switch (type) {
      case 'home':
      case '1':
      case 1:
        return 'success'
      case 'work':
      case '2':
      case 2:
        return 'primary'
      case 'other':
      case '3':
      case 3:
        return 'default'
      default:
        return 'default'
    }
  }

  // Helper function to get address type label
  const getAddressTypeLabel = (type, customLabel) => {
    if (customLabel) return customLabel

    switch (type) {
      case 'home':
      case '1':
      case 1:
        return 'Home'
      case 'work':
      case '2':
      case 2:
        return 'Work'
      case 'other':
      case '3':
      case 3:
        return 'Other'
      default:
        return 'Address'
    }
  }

  const [newAddress, setNewAddress] = useState({
    full_name: '',
    mobile: '',
    country: '',
    street: '',
    house: '',
    city: '',
    postal_code: '',
    district: '',
    you_are_here: 'Home',
    landmark: ''
  })

  const [orderInfo, setOrderInfo] = useState({
    additionalInfo: ''
  })

  // Update newAddress when userData or homeAddress changes
  React.useEffect(() => {
    setNewAddress({
      full_name: userData?.userFullname || '',
      mobile: userData?.userMobile || '',
      country: homeAddress?.country_label || homeAddress?.country_code || '',
      street: homeAddress?.street || '',
      house: homeAddress?.house || '',
      city: homeAddress?.city || '',
      postal_code: homeAddress?.postal_code || '',
      district: homeAddress?.district || '',
      you_are_here: 'Home',
      landmark: ''
    })
  }, [userData, homeAddress])

  // Generate saved addresses based on the actual address data from API
  const savedAddresses =
    allAddresses && allAddresses.length > 0
      ? allAddresses.map(addr => ({
          id: addr.id?.toString() || 'new',
          name: addr.full_name || userData?.userFullname || 'User',
          phone: addr.mobile || userData?.userMobile || '',
          address:
            addr.formattedAddress ||
            [
              addr.house,
              addr.street,
              addr.city,
              addr.district,
              addr.country_label || addr.country_code,
              addr.postal_code
            ]
              .filter(Boolean)
              .join(', '),
          type: addr.type,
          typeLabel: addr.typeLabel || getAddressTypeLabel(addr.type, addr.typeLabel),
          isActive: addr.is_active == 1,
          lat: parseFloat(addr.latitude || addr.lat || addr.user_latitude || 0) || null,
          lng: parseFloat(addr.longitude || addr.lng || addr.user_longitude || 0) || null
        }))
      : homeAddress && Object.keys(homeAddress).length > 0
        ? [
            {
              id: homeAddress.id?.toString() || '1',
              name: homeAddress.full_name || userData?.userFullname || 'User',
              phone: homeAddress.mobile || userData?.userMobile || '',
              address:
                homeAddress.formattedAddress ||
                [
                  homeAddress.house,
                  homeAddress.street,
                  homeAddress.city,
                  homeAddress.district,
                  homeAddress.country_label || homeAddress.country_code,
                  homeAddress.postal_code
                ]
                  .filter(Boolean)
                  .join(', '),
              type: homeAddress.type,
              typeLabel: homeAddress.typeLabel || getAddressTypeLabel(homeAddress.type, homeAddress.typeLabel),
              isActive: homeAddress.is_active === 1,
              lat: parseFloat(homeAddress.latitude || homeAddress.lat || homeAddress.user_latitude || 0) || null,
              lng: parseFloat(homeAddress.longitude || homeAddress.lng || homeAddress.user_longitude || 0) || null
            }
          ]
        : []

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
              // Get the actual price per unit, quantity, discount, and tax
              const unitPrice = parseFloat(product.price || product.unit_price || 0)
              const quantity = parseInt(product.quantity || product.qty || 0)
              const discount = parseFloat(product.discount || 0)
              const taxAmount = parseFloat(product.tax_amount || 0)

              // Calculate total amount: (unitPrice * quantity) - discount + tax
              const subtotal = unitPrice * quantity
              const totalAmount = subtotal - discount + taxAmount

              console.log('Mapping product with calculation:', {
                original: product,
                calculated: {
                  unitPrice,
                  quantity,
                  discount,
                  taxAmount,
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
                taxAmount: taxAmount,
                image: product.product_image || product.img,
                maxQty: product.max_qty || product.max
              }
            })
          }
        ]
      : null

  console.log('Final storeOrders:', storeOrders)

  const handleNewAddressChange = e => {
    setNewAddress({ ...newAddress, [e.target.name]: e.target.value })
  }

  const handleOrderInfoChange = e => {
    setOrderInfo({ ...orderInfo, [e.target.name]: e.target.value })
  }

  // Handle place order
  const handlePlaceOrder = async () => {
    try {
      setLoading(true)

      // Get selected address details
      let selectedAddressData = savedAddresses.find(addr => addr.id === selectedAddress)

      // If no saved address is selected, check if using new address
      if (!selectedAddressData && selectedAddress === 'new') {
        // Validate new address fields
        if (!newAddress.full_name || !newAddress.mobile || !newAddress.street || !newAddress.city) {
          alert('Please fill in all required address fields')
          setLoading(false)

          return
        }

        selectedAddressData = {
          name: newAddress.full_name,
          phone: newAddress.mobile,
          house: newAddress.house,
          street: newAddress.street,
          city: newAddress.city,
          district: newAddress.district,
          country: newAddress.country,
          postal_code: newAddress.postal_code,
          full_name: newAddress.full_name,
          mobile: newAddress.mobile
        }
      }

      if (!selectedAddressData) {
        alert('Please select a delivery address')
        setLoading(false)

        return
      }

      // Validate products
      if (!productDetails || productDetails.length === 0) {
        alert('No products in cart')
        setLoading(false)

        return
      }

      // Prepare order data
      const orderData = {
        userID: userData?.userID,
        paymentMethod,
        subtotal: checkoutSummary?.subtotal || 0,
        total: checkoutSummary?.total || 0,
        deliveryFee: checkoutSummary?.delivery || vendorData?.deliveryFee || 0,
        taxAmount: checkoutSummary?.tax || 0,
        discount: 0,
        notes: orderInfo.additionalInfo || '',

        // Address information
        selectedAddress: selectedAddressData,

        // Customer information
        customerName: selectedAddressData.name || userData?.userFullname,
        customerMobile: selectedAddressData.phone || userData?.userMobile,

        // Products with proper mapping
        products: productDetails.map(product => {
          const unitPrice = parseFloat(product.price || product.unit_price || 0)
          const quantity = parseInt(product.quantity || product.qty || 1)
          const discount = parseFloat(product.discount || 0)
          const taxAmount = parseFloat(product.tax_amount || 0)
          const totalPrice = unitPrice * quantity - discount + taxAmount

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
            tax_amount: taxAmount,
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
        taxAmount: orderData.taxAmount,
        finalTotal: orderData.total,
        productCount: orderData.products.length,
        products: orderData.products.map(p => ({
          name: p.product_name,
          qty: p.quantity,
          unitPrice: p.unit_price,
          totalPrice: p.total_price
        }))
      })

      // Call the place order API
      const response = await axios.post('/api/order/place-order', {
        orderDetails: orderData
      })

      console.log('Order placement response:', response.data)

      if (response.data.status === 200) {
        alert('Order placed successfully!')

        // Update cart count in navbar after successful checkout
        updateCartCount()

        // Close the checkout modal/dialog
        if (onClose) {
          onClose()
        }

        // Redirect to home page
        router.push('/')
      } else {
        alert(response.data.message || 'Failed to place order')
      }
    } catch (error) {
      console.error('Error placing order:', error)
      alert('Failed to place order. Please try again.')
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
    const selectedAddr = savedAddresses.find(addr => addr.id === selectedAddress)

    if (selectedAddr && selectedAddr.lat && selectedAddr.lng) {
      console.log('Calculating distance between:', {
        userLat: selectedAddr.lat,
        userLng: selectedAddr.lng,
        storeLat: store.latitude,
        storeLng: store.longitude
      })

      const distanceInfo = getDistanceInfo(
        parseFloat(selectedAddr.lat),
        parseFloat(selectedAddr.lng),
        parseFloat(store.latitude),
        parseFloat(store.longitude),
        { unit: 'km', showDecimals: true }
      )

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
          <Card className='shadow-lg rounded-2xl'>
            <CardContent>
              <Typography variant='h6' className='mb-4 font-semibold'>
                Select Delivery Address
              </Typography>

              {savedAddresses && savedAddresses.length > 0 ? (
                savedAddresses.length > 2 ? (
                  <Box className='px-2 mb-4'>
                    <Slider {...addressSliderSettings}>
                      {savedAddresses.map(addr => (
                        <Box key={addr.id} className='px-2'>
                          <Card
                            className={`cursor-pointer transition-all duration-200 border-2 ${
                              selectedAddress === addr.id
                                ? 'border-deligo-600 '
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => setSelectedAddress(addr.id)}
                          >
                            <CardContent>
                              <Box className='flex items-center justify-between mb-2 ml-0'>
                                <Radio
                                  checked={selectedAddress === addr.id}
                                  onChange={() => setSelectedAddress(addr.id)}
                                  value={addr.id}
                                  size='small'
                                  disabled={!addr.isActive}
                                />
                                <Box className='flex items-center gap-2'>
                                  <Chip
                                    label={addr.typeLabel}
                                    color={getAddressTypeColor(addr.type)}
                                    size='small'
                                    variant='outlined'
                                  />
                                </Box>
                              </Box>
                              <Box className={`p-2 ${!addr.isActive ? 'opacity-75' : ''}`}>
                                <Typography className='font-medium text-sm text-gray-900 dark:text-white '>
                                  {addr.name}
                                </Typography>
                                <Typography variant='caption' className='text-gray-600 dark:text-white'>
                                  {addr.phone}
                                </Typography>
                                <Typography variant='caption' className='text-gray-800 block mt-1 dark:text-slate-400'>
                                  {addr.address}
                                </Typography>
                              </Box>
                            </CardContent>
                          </Card>
                        </Box>
                      ))}
                    </Slider>
                  </Box>
                ) : (
                  <RadioGroup value={selectedAddress} onChange={e => setSelectedAddress(e.target.value)}>
                    {savedAddresses.map(addr => (
                      <Box key={addr.id} className='mb-3'>
                        <Box className='flex items-center justify-between mb-1'>
                          <Typography variant='subtitle2' className='font-medium'>
                            {addr.typeLabel}
                          </Typography>
                          <Box className='flex items-center gap-2'>
                            <Chip
                              label={addr.typeLabel}
                              color={getAddressTypeColor(addr.type)}
                              size='small'
                              variant='outlined'
                            />
                            {!addr.isActive && <Chip label='Inactive' color='error' size='small' variant='outlined' />}
                          </Box>
                        </Box>
                        <FormControlLabel
                          value={addr.id}
                          control={<Radio disabled={!addr.isActive} />}
                          label={
                            <Box className={!addr.isActive ? 'opacity-50' : ''}>
                              <Typography className='font-medium'>{addr.name}</Typography>
                              <Typography variant='body2' className='dark:text-white'>
                                {addr.phone}
                              </Typography>
                              <Typography variant='body2' className='text-gray-600 dark:text-slate-50'>
                                {addr.address}
                              </Typography>
                              {addr.lat && addr.lng && (
                                <Typography variant='caption' className='text-gray-500 block mt-1'>
                                  📍 Coordinates: {addr.lat}, {addr.lng}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                      </Box>
                    ))}
                  </RadioGroup>
                )
              ) : (
                <Box className='p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mb-4'>
                  <Typography variant='body2' className='text-gray-600 dark:text-gray-300 text-center'>
                    No saved addresses found. Please add a new address below.
                  </Typography>
                </Box>
              )}

              <Divider className='my-4' />

              <Typography variant='h6' className='mb-2 font-semibold'>
                Add New Address
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    name='full_name'
                    label='Full Name'
                    value={newAddress.full_name}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    name='mobile'
                    label='Phone Number'
                    value={newAddress.mobile}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name='country'
                    label='Country'
                    value={newAddress.country}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name='house'
                    label='House number and street address'
                    value={newAddress.house}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name='street'
                    label='Street (Optional)'
                    value={newAddress.street}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    name='city'
                    label='City'
                    value={newAddress.city}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    name='postal_code'
                    label='Postal Code'
                    value={newAddress.postal_code}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    name='district'
                    label='District (Optional)'
                    value={newAddress.district || ''}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    name='you_are_here'
                    label='Address Type'
                    value={newAddress.you_are_here}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                    select
                    SelectProps={{
                      native: true
                    }}
                  >
                    <option value='Home'>Home</option>
                    <option value='Work'>Work</option>
                    <option value='Other'>Other</option>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name='landmark'
                    label='Landmark (Optional)'
                    value={newAddress.landmark || ''}
                    onChange={handleNewAddressChange}
                    className='mt-2'
                    placeholder='Nearby landmark to help find your address...'
                  />
                </Grid>
              </Grid>
              <Button variant='contained' color='primary' className='mt-4 float-right mb-4'>
                Save Address
              </Button>
            </CardContent>
          </Card>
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
                          {prod.taxAmount > 0 && (
                            <span className='text-gray-500 text-xs block'>Tax: €{prod.taxAmount}</span>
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
                              const taxAmount = parseFloat(product.taxAmount || 0)

                              return storeTotal + (unitPrice * quantity - discount + taxAmount)
                            }, 0),
                          0
                        )
                      : 0

                  // Use checkout summary if available, otherwise use calculated values
                  const subtotal = checkoutSummary?.subtotal || calculatedSubtotal
                  const deliveryFee = checkoutSummary?.delivery || vendorData?.deliveryFee || 2.5
                  const tax = checkoutSummary?.tax || subtotal * (vendorData?.taxRate || 0.08)
                  const total = checkoutSummary?.total || subtotal + deliveryFee + tax

                  console.log('Order Summary Calculation:', {
                    calculatedSubtotal,
                    checkoutSummary,
                    finalValues: { subtotal, deliveryFee, tax, total }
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
                      <Box className='flex justify-between items-center mb-2'>
                        <Typography variant='body2'>
                          Tax ({((vendorData?.taxRate || 0.08) * 100).toFixed(0)}%)
                        </Typography>
                        <Typography variant='body2'>€{tax.toFixed(2)}</Typography>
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
                  <FormControlLabel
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
                  />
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
    </Box>
  )
}

export default CheckoutPage
