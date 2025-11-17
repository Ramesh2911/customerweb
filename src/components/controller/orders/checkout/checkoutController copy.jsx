'use client'
import { useState, useEffect } from 'react'

import axios from 'axios'

import { Box } from '@mui/material'

import Loader from '@/components/loader'

import CheckOutPage from '@/views/checkout/checkout'

const HomeProductListOne = ({ vendorId, orderDetails, onClose }) => {
  console.log('CheckoutController received:', { vendorId, orderDetails })

  const [products, setProducts] = useState([])
  const [vendorData, setVendorData] = useState(null)
  const [checkoutSummary, setCheckoutSummary] = useState(null)
  const [userId, setUserId] = useState()
  const [userData, setUserData] = useState('')
  const [address, setAddress] = useState('')
  const [allAddresses, setAllAddresses] = useState([]) // Store all user addresses

  // Optional: loading state
  const [loading, setLoading] = useState(false)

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
        userLoggedIn: token.userLoggedIn
      }

      setUserData(userDataObj)
      setUserId(token.userID || '')
    }
  }, [])

  // Update products when orderDetails prop changes
  useEffect(() => {
    console.log('Processing orderDetails:', orderDetails)

    if (Array.isArray(orderDetails)) {
      // Handle direct array format (current format coming from cart)
      //console.log('Processing orderDetails as direct array:', orderDetails)

      const mappedProducts = orderDetails.map(product => {
        //console.log('Processing product:', product)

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
      const tax = subtotal * 0.1 // Assuming 10% tax rate, you can adjust this
      const delivery = 5.0 // Default delivery fee, you can adjust this
      const total = subtotal + tax + delivery

      setCheckoutSummary({
        subtotal,
        tax,
        delivery,
        total
      })
    } else if (orderDetails && typeof orderDetails === 'object') {
      // Handle the structured checkout data from the API
      if (orderDetails.vendor) {
        // Map vendor fields properly from API response to expected format
        const mappedVendorData = {
          id: orderDetails.vendor.id,
          name: orderDetails.vendor.name,
          logo: orderDetails.vendor.logo,
          address: orderDetails.vendor.address,
          openTime: orderDetails.vendor.openTime,
          closeTime: orderDetails.vendor.closeTime,
          latitude: orderDetails.vendor.vendorLatitude, // Map vendorLatitude to latitude
          longitude: orderDetails.vendor.vendorLongitude, // Map vendorLongitude to longitude
          vendorLatitude: orderDetails.vendor.vendorLatitude, // Keep original as well
          vendorLongitude: orderDetails.vendor.vendorLongitude, // Keep original as well
          deliveryFee: orderDetails.vendor.deliveryFee,
          taxRate: orderDetails.vendor.taxRate,
          cartId: orderDetails.vendor.cartId,
          isActive: 'A' // Assuming active if we can checkout
        }

        setVendorData(mappedVendorData)
        console.log('Vendor data set from orderDetails:', mappedVendorData)
      }

      if (orderDetails.summary) {
        setCheckoutSummary(orderDetails.summary)
        console.log('Checkout summary set:', orderDetails.summary)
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
  }, [orderDetails, vendorId])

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

  if (loading) {
    return <Loader />
  }

  return (
    <>
      {/* Pass userData, productDetails, homeAddress, allAddresses, vendorData, and checkoutSummary to CheckoutPage */}
      <CheckOutPage
        userData={userData}
        productDetails={products}
        homeAddress={address}
        allAddresses={allAddresses}
        vendorData={vendorData}
        checkoutSummary={checkoutSummary}
        onClose={onClose}
      />
    </>
  )
}

export default HomeProductListOne
