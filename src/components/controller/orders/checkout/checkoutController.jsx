'use client'
import { useState, useEffect, useCallback } from 'react'

import axios from 'axios'

import { Box } from '@mui/material'

import Loader from '@/components/loader'
import { calculateDistance } from '@/utils/distanceCalculator'

import CheckOutPage from '@/views/checkout/checkout'

// Delivery fee configuration
const DELIVERY_CONFIG = {
  baseRate: 2.5, // Base delivery fee in currency units per km
  minimumFee: 3.0, // Minimum delivery fee
  maximumFee: 15.0, // Maximum delivery fee for very long distances
  freeDeliveryDistance: 2.0 // Distance in km under which delivery is free
}

/**
 * Calculate delivery fee based on distance between vendor and customer
 * @param {number} vendorLat - Vendor's latitude
 * @param {number} vendorLng - Vendor's longitude
 * @param {number} customerLat - Customer's latitude
 * @param {number} customerLng - Customer's longitude
 * @returns {number} Calculated delivery fee
 */
const calculateDeliveryFee = (vendorLat, vendorLng, customerLat, customerLng) => {
  // Validate coordinates
  console.log('🚚 Delivery fee calculation inputs:', { vendorLat, vendorLng, customerLat, customerLng })

  if (!vendorLat || !vendorLng || !customerLat || !customerLng) {
    console.warn('❌ Missing coordinates for delivery fee calculation, using minimum fee:', DELIVERY_CONFIG.minimumFee)
    console.warn('Missing values:', {
      vendorLat: !vendorLat,
      vendorLng: !vendorLng,
      customerLat: !customerLat,
      customerLng: !customerLng
    })

    return DELIVERY_CONFIG.minimumFee
  }

  // Calculate distance using the utility function
  const distance = calculateDistance(vendorLat, vendorLng, customerLat, customerLng, 'km')

  if (distance === null) {
    console.warn('Could not calculate distance, using default fee')

    return DELIVERY_CONFIG.minimumFee
  }

  console.log(`📏 Distance calculated: ${distance}km`)

  // Free delivery for short distances
  if (distance <= DELIVERY_CONFIG.freeDeliveryDistance) {
    console.log('🆓 Free delivery applied due to short distance')

    return 0
  }

  // Calculate fee based on distance
  let deliveryFee = distance * DELIVERY_CONFIG.baseRate

  // Apply minimum fee
  if (deliveryFee < DELIVERY_CONFIG.minimumFee) {
    deliveryFee = DELIVERY_CONFIG.minimumFee
  }

  // Apply maximum fee cap
  if (deliveryFee > DELIVERY_CONFIG.maximumFee) {
    deliveryFee = DELIVERY_CONFIG.maximumFee
  }

  // Round to 2 decimal places
  const finalFee = Math.round(deliveryFee * 100) / 100

  console.log(
    `💰 Calculated delivery fee: €${finalFee} for ${distance}km (baseRate: €${DELIVERY_CONFIG.baseRate}/km, min: €${DELIVERY_CONFIG.minimumFee}, max: €${DELIVERY_CONFIG.maximumFee})`
  )

  return finalFee
}

/**
 * Validate and format checkout summary values
 * @param {Object} summary - Raw summary object
 * @returns {Object} Validated summary with proper number formatting
 */
const validateSummary = summary => {
  return {
    subtotal: isNaN(summary.subtotal) ? 0 : parseFloat(Number(summary.subtotal).toFixed(2)),
    tax: isNaN(summary.tax) ? 0 : parseFloat(Number(summary.tax).toFixed(2)),
    delivery: isNaN(summary.delivery) ? 0 : parseFloat(Number(summary.delivery).toFixed(2)),
    total: isNaN(summary.total) ? 0 : parseFloat(Number(summary.total).toFixed(2))
  }
}

const HomeProductListOne = ({ vendorId, orderDetails, onClose }) => {
  console.log('CheckoutController received:', { vendorId, orderDetails })

  const [products, setProducts] = useState([])
  const [vendorData, setVendorData] = useState(null)
  const [vendorAddress, setVendorAddress] = useState(null)
  const [checkoutSummary, setCheckoutSummary] = useState(null)
  const [userId, setUserId] = useState()
  const [userData, setUserData] = useState('')
  const [address, setAddress] = useState('')
  const [allAddresses, setAllAddresses] = useState([]) // Store all user addresses

  // Optional: loading state
  const [loading, setLoading] = useState(false)

  // Function to fetch vendor address by vendor ID
  const fetchVendorAddress = useCallback(async vendorIdToFetch => {
    if (!vendorIdToFetch) return null

    try {
      console.log('Fetching vendor address for vendor ID:', vendorIdToFetch)
      const response = await axios.get(`/api/address/get-vendor-address?id=${vendorIdToFetch}`)

      if (response.data && response.data.status === 200 && response.data.data) {
        console.log('✅ Vendor address fetched successfully for vendor', vendorIdToFetch, ':', response.data.data)
        setVendorAddress(response.data.data)

        return response.data.data
      } else {
        console.warn('⚠️ No vendor address found for vendor ID:', vendorIdToFetch)

        return null
      }
    } catch (error) {
      console.error('Error fetching vendor address:', error)

      return null
    }
  }, [])

  useEffect(() => {
    const tokenData = localStorage.getItem('tokenData')

    if (tokenData) {
      const token = JSON.parse(tokenData)

      // Map user fields from token
      const userDataObj = {
        userID: token.userID,
        userEmail: token.userEmail,
        userMobile: token.userMobile,
        userFullname: token.userFullname,
        userFirstName: token.userFirstName,
        userLastName: token.userLastName,
        userPrefix: token.userPrefix,
        userLoggedIn: token.userLoggedIn,
        userLatitude: token.userLatitude,
        userLongitude: token.userLongitude
      }

      setUserData(userDataObj)
      setUserId(token.userID || '')
    }
  }, [])

  // Fetch vendor address when vendorId is available
  useEffect(() => {
    if (vendorId) {
      fetchVendorAddress(vendorId)
    }
  }, [vendorId, fetchVendorAddress])

  // Update products when orderDetails prop changes
  useEffect(() => {
    console.log('🔄 Processing orderDetails:', orderDetails)
    console.log('📋 OrderDetails type:', Array.isArray(orderDetails) ? 'ARRAY (Cart)' : typeof orderDetails)

    if (Array.isArray(orderDetails)) {
      console.log('🛒 Taking CART checkout path (Array format)')

      // Handle direct array format (current format coming from cart)
      //console.log('Processing orderDetails as direct array:', orderDetails)

      const mappedProducts = orderDetails.map(product => {
        console.log('🛍️ Processing individual product:', {
          id: product.id,
          name: product.name,
          price: product.price,
          qty: product.qty,
          totalAmount: product.totalAmount,
          calculated: product.price * product.qty
        })

        return {
          productId: product.id,
          product_name: product.name,
          product_description: product.desc || '',
          quantity: product.qty,
          price: product.price || 0,
          unit_price: product.price || 0,
          subtotal: product.totalAmount || product.price * product.qty || 0,
          total_amount: product.totalAmount || product.price * product.qty || 0,
          totalAmount: product.totalAmount || product.price * product.qty || 0,
          product_image: product.img || '',
          max_qty: product.max || 99,
          cart_id: product.cartId || product.coid,
          vendor_id: vendorId,
          sku: product.sku || ''
        }
      })

      //console.log('Mapped products from array:', mappedProducts)
      setProducts(mappedProducts)

      // Calculate summary from products
      const subtotal = mappedProducts.reduce((sum, product) => sum + (product.totalAmount || 0), 0)

      console.log('📊 Cart Summary Calculation - Product Analysis:', {
        productCount: mappedProducts.length,
        products: mappedProducts.map(p => ({
          name: p.product_name,
          price: p.price,
          qty: p.quantity,
          totalAmount: p.totalAmount,
          calculated: p.price * p.quantity
        })),
        calculatedSubtotal: subtotal
      })

      // Use calculated delivery fee if we have vendor and customer coordinates, otherwise use default
      let delivery = 5.0 // Default delivery fee

      if (
        (vendorData || vendorAddress) &&
        address &&
        (address.lat || address.latitude) &&
        (address.lng || address.longitude)
      ) {
        // Use fetched vendor address coordinates if available, fallback to vendorData coordinates
        const vendorLatitude = vendorAddress?.latitude || vendorData?.vendorLatitude
        const vendorLongitude = vendorAddress?.longitude || vendorData?.vendorLongitude

        console.log('🎯 Cart Delivery Calculation Context:', {
          hasVendorAddress: !!vendorAddress,
          hasVendorData: !!vendorData,
          vendorLatitude,
          vendorLongitude,
          customerLat: address?.lat || address?.latitude,
          customerLng: address?.lng || address?.longitude
        })

        if (vendorLatitude && vendorLongitude) {
          delivery = calculateDeliveryFee(
            vendorLatitude,
            vendorLongitude,
            address.lat || address.latitude,
            address.lng || address.longitude
          )
          console.log('✅ Using calculated delivery fee for cart checkout:', delivery)
        } else {
          console.log('❌ Missing vendor coordinates, using default delivery fee:', delivery)
        }
      } else {
        console.log('❌ Missing vendor/address data, using default delivery fee:', delivery)
      }

      const total = subtotal + delivery

      console.log('🧾 Cart Checkout Summary Calculation:', {
        subtotal: `€${subtotal}`,
        delivery: `€${delivery}`,
        total: `€${total}`,
        hasVendorCoords: !!(vendorLatitude && vendorLongitude),
        hasCustomerCoords: !!((address?.lat || address?.latitude) && (address?.lng || address?.longitude)),
        vendorDataAvailable: !!vendorData,
        vendorAddressAvailable: !!vendorAddress,
        addressAvailable: !!address,
        calculation: `${subtotal} + ${delivery} = ${total}`,
        rawValues: { subtotal, delivery, total }
      })

      // Ensure all values are valid numbers
      const validatedSummary = validateSummary({
        subtotal,
        tax: 0, // No tax calculation needed
        delivery,
        total
      })

      console.log('✅ Final validated cart summary:', validatedSummary)

      setCheckoutSummary(validatedSummary)
    } else if (orderDetails && typeof orderDetails === 'object') {
      console.log('🏪 Taking API checkout path (Object format)')

      // Handle the structured checkout data from the API
      if (orderDetails.vendor) {
        console.log('Processing vendor data from orderDetails:', orderDetails.vendor)

        // Use fetched vendor address coordinates if available, fallback to orderDetails coordinates
        const vendorLat = vendorAddress?.latitude || orderDetails.vendor.vendorLatitude
        const vendorLng = vendorAddress?.longitude || orderDetails.vendor.vendorLongitude
        const customerLat = address?.lat || address?.latitude
        const customerLng = address?.lng || address?.longitude

        console.log('Vendor coordinates (from API or orderDetails):', { vendorLat, vendorLng })
        console.log('Vendor address from API:', vendorAddress)
        console.log('Customer address:', address)
        console.log('Customer coordinates:', { customerLat, customerLng })

        const calculatedDeliveryFee = calculateDeliveryFee(vendorLat, vendorLng, customerLat, customerLng)

        // Map vendor fields properly from API response to expected format
        const mappedVendorData = {
          id: orderDetails.vendor.id,
          name: orderDetails.vendor.name,
          logo: orderDetails.vendor.logo,
          address: vendorAddress?.address || orderDetails.vendor.address,
          openTime: orderDetails.vendor.openTime,
          closeTime: orderDetails.vendor.closeTime,
          latitude: vendorLat, // Use fetched coordinates or fallback
          longitude: vendorLng, // Use fetched coordinates or fallback
          vendorLatitude: vendorLat, // Keep for consistency
          vendorLongitude: vendorLng, // Keep for consistency
          deliveryFee: calculatedDeliveryFee, // Use calculated delivery fee
          taxRate: orderDetails.vendor.taxRate,
          cartId: orderDetails.vendor.cartId,
          isActive: 'A' // Assuming active if we can checkout
        }

        setVendorData(mappedVendorData)
        console.log('Vendor data set from orderDetails with calculated delivery fee:', mappedVendorData)
      }

      if (orderDetails.summary) {
        // Update the summary with calculated delivery fee if available
        const originalSummary = orderDetails.summary
        let updatedSummary = { ...originalSummary }

        // Use fetched vendor address coordinates if available, fallback to orderDetails coordinates
        const vendorLatForSummary = vendorAddress?.latitude || orderDetails.vendor?.vendorLatitude
        const vendorLngForSummary = vendorAddress?.longitude || orderDetails.vendor?.vendorLongitude

        // If we have coordinates, calculate delivery fee
        if (
          vendorLatForSummary &&
          vendorLngForSummary &&
          (address?.lat || address?.latitude) &&
          (address?.lng || address?.longitude)
        ) {
          const calculatedDeliveryForSummary = calculateDeliveryFee(
            vendorLatForSummary,
            vendorLngForSummary,
            address.lat || address.latitude,
            address.lng || address.longitude
          )

          updatedSummary = {
            ...originalSummary,
            delivery: calculatedDeliveryForSummary,
            total: originalSummary.subtotal + calculatedDeliveryForSummary
          }

          console.log('🧾 API Checkout Summary Calculation:', {
            originalSubtotal: `€${originalSummary.subtotal}`,
            originalTax: `€${originalSummary.tax || 0}`,
            originalDelivery: `€${originalSummary.delivery}`,
            calculatedDelivery: `€${calculatedDeliveryForSummary}`,
            newTotal: `€${updatedSummary.total}`,
            vendorCoords: { lat: vendorLatForSummary, lng: vendorLngForSummary },
            customerCoords: { lat: address?.lat || address?.latitude, lng: address?.lng || address?.longitude },
            rawValues: {
              subtotal: originalSummary.subtotal,
              tax: originalSummary.tax || 0,
              delivery: calculatedDeliveryForSummary,
              total: updatedSummary.total
            }
          })

          // Validate the updated summary
          updatedSummary = validateSummary(updatedSummary)

          console.log('✅ Final validated API summary:', updatedSummary)
          console.log('Updated summary with calculated delivery fee:', updatedSummary)
        }

        setCheckoutSummary(updatedSummary)
        console.log('Checkout summary set:', updatedSummary)
      }

      if (orderDetails.products && Array.isArray(orderDetails.products)) {
        // Map the products with vendor information
        const mappedProducts = orderDetails.products.map(product => ({
          productId: product.id,
          product_name: product.name,
          product_description: product.desc,
          quantity: product.qty,
          price: product.price,
          unit_price: product.price,
          subtotal: product.subTotal,
          total_amount: product.totalAmount,
          totalAmount: product.totalAmount,
          product_image: product.img,
          max_qty: product.max,
          cart_id: product.cartId,
          vendor_id: orderDetails.vendor?.id || vendorId,
          sku: product.sku || '',

          // Add vendor information to each product for easier access
          company_name: orderDetails.vendor?.name,
          shop_logo: orderDetails.vendor?.logo,
          shop_open_time: orderDetails.vendor?.openTime,
          shop_close_time: orderDetails.vendor?.closeTime,
          latitude: orderDetails.vendor?.vendorLatitude,
          longitude: orderDetails.vendor?.vendorLongitude,
          is_active: 'A' // Assuming active if we can checkout
        }))

        console.log('Mapped products with vendor data:', mappedProducts)
        setProducts(mappedProducts)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderDetails, vendorId, vendorAddress, address])

  useEffect(() => {
    if (!userId) return
    setLoading(true)

    const fetchAddresses = async () => {
      try {
        setLoading(true)

        // Fetch all user addresses for better selection in checkout
        const allAddressesResponse = await axios.get(`/api/address/get-user-addresses?userId=${userId}`)

        console.log('All addresses API response:', allAddressesResponse.data)

        if (
          allAddressesResponse.data &&
          allAddressesResponse.data.status === 200 &&
          Array.isArray(allAddressesResponse.data.data)
        ) {
          setAllAddresses(allAddressesResponse.data.data)

          // Set primary address (first address or home address)
          if (allAddressesResponse.data.data.length > 0) {
            const addresses = allAddressesResponse.data.data
            let primaryAddress = addresses[0] // Default to first address

            // Try to find home address (type 1) or use first available
            const homeAddress = addresses.find(addr => addr.type === 1 || addr.type === '1')

            if (homeAddress) {
              primaryAddress = homeAddress
            }

            console.log('Using primary address:', primaryAddress)
            console.log('Primary address coordinates:', {
              lat: primaryAddress.lat,
              lng: primaryAddress.lng
            })
            setAddress(primaryAddress)
          } else {
            console.log('No addresses found for user')
            setAddress({})
          }
        } else {
          console.log('Failed to fetch addresses or no data')
          setAllAddresses([])
          setAddress({})
        }
      } catch (error) {
        console.error('Failed to fetch addresses:', error)

        // Fallback to empty arrays/objects
        setAllAddresses([])
        setAddress({})
      } finally {
        setLoading(false)
      }
    }

    fetchAddresses()
  }, [userId])

  // Recalculate delivery fee when address or vendor coordinates change
  const updateDeliveryFee = useCallback(
    (currentVendorData, currentAddress) => {
      // Use fetched vendor address coordinates if available, fallback to vendorData coordinates
      const vendorLatitude = vendorAddress?.latitude || currentVendorData?.vendorLatitude
      const vendorLongitude = vendorAddress?.longitude || currentVendorData?.vendorLongitude

      if (
        (currentVendorData || vendorAddress) &&
        currentAddress &&
        (currentAddress.lat || currentAddress.latitude) &&
        (currentAddress.lng || currentAddress.longitude) &&
        vendorLatitude &&
        vendorLongitude
      ) {
        const recalculatedDeliveryFee = calculateDeliveryFee(
          vendorLatitude,
          vendorLongitude,
          currentAddress.lat || currentAddress.latitude,
          currentAddress.lng || currentAddress.longitude
        )

        // Update vendor data with new delivery fee if it changed
        if (!currentVendorData || currentVendorData.deliveryFee !== recalculatedDeliveryFee) {
          console.log('🔄 Updating vendor data with new delivery fee:', {
            oldFee: currentVendorData?.deliveryFee || 'none',
            newFee: recalculatedDeliveryFee,
            vendorLatitude,
            vendorLongitude
          })

          setVendorData(prevVendorData => ({
            ...prevVendorData,
            deliveryFee: recalculatedDeliveryFee,
            vendorLatitude: vendorLatitude,
            vendorLongitude: vendorLongitude
          }))
          console.log('Updated delivery fee due to address/vendor change:', recalculatedDeliveryFee)

          // Also update checkout summary
          setCheckoutSummary(prevSummary => {
            if (prevSummary) {
              const oldTotal = prevSummary.total

              const updatedSummary = {
                ...prevSummary,
                delivery: recalculatedDeliveryFee,
                total: prevSummary.subtotal + recalculatedDeliveryFee
              }

              console.log('🧾 Dynamic Summary Update:', {
                subtotal: `€${prevSummary.subtotal}`,
                tax: `€${prevSummary.tax || 0}`,
                oldDelivery: `€${prevSummary.delivery}`,
                newDelivery: `€${recalculatedDeliveryFee}`,
                oldTotal: `€${oldTotal}`,
                newTotal: `€${updatedSummary.total}`,
                rawCalculation: `${prevSummary.subtotal} + ${recalculatedDeliveryFee} = ${updatedSummary.total}`
              })

              // Validate all values before returning
              const validatedDynamicSummary = validateSummary(updatedSummary)

              console.log('✅ Final validated dynamic summary:', validatedDynamicSummary)
              console.log('Updated checkout summary with new delivery fee:', validatedDynamicSummary)

              return validatedDynamicSummary
            }

            return prevSummary
          })
        } else {
          console.log('💡 Delivery fee unchanged, no update needed:', recalculatedDeliveryFee)
        }
      }
    },
    [vendorAddress]
  )

  // Update delivery fee when address changes
  useEffect(() => {
    if (vendorData && address) {
      updateDeliveryFee(vendorData, address)
    }
  }, [address, vendorData, updateDeliveryFee])

  // Recalculate delivery fee when vendor address is fetched
  useEffect(() => {
    if (vendorAddress && address) {
      updateDeliveryFee(vendorData, address)
    }
  }, [vendorAddress, address, vendorData, updateDeliveryFee])

  if (loading) {
    return <Loader />
  }

  // Final validation of checkout summary before passing to component
  const finalCheckoutSummary = checkoutSummary ? validateSummary(checkoutSummary) : null

  console.log('🔍 Final checkout summary being passed to CheckOutPage:', finalCheckoutSummary)

  return (
    <>
      {/* Pass userData, productDetails, homeAddress, allAddresses, vendorData, and checkoutSummary to CheckoutPage */}
      <CheckOutPage
        userData={userData}
        productDetails={products}
        homeAddress={address}
        allAddresses={allAddresses}
        vendorData={vendorData}
        checkoutSummary={finalCheckoutSummary}
        onClose={onClose}
      />
    </>
  )
}

export default HomeProductListOne
