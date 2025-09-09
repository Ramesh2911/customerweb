'use client'

import { useEffect, useState } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import axios from 'axios'

import { Box, Typography, Button } from '@mui/material'

import CheckoutController from '@/components/controller/orders/checkout/checkoutController'
import Loader from '@/components/loader'
import { decode } from '@/configs/encryption'

const CheckoutPage = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [checkoutData, setCheckoutData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        // Get encrypted vendor ID from URL parameters
        const encryptedVendorId = searchParams.get('v')

        if (!encryptedVendorId) {
          console.log('No vendor ID found in URL, redirecting to cart')
          router.push('/cart')

          return
        }

        // Decrypt the vendor ID
        const vendorId = decode(decodeURIComponent(encryptedVendorId))

        console.log('Decrypted vendor ID:', vendorId)

        // Get user ID from localStorage
        const tokenData = localStorage.getItem('tokenData')

        if (!tokenData) {
          console.log('No token data found, redirecting to login')
          router.push('/login')

          return
        }

        const token = JSON.parse(tokenData)
        const userId = token.userID

        if (!userId) {
          console.log('No user ID found in token, redirecting to login')
          router.push('/login')

          return
        }

        console.log('Fetching checkout details for:', { vendorId, userId })

        // Fetch checkout details from API
        const response = await axios.post('/api/checkout/get-checkout-details', {
          vendorId: vendorId,
          userId: userId
        })

        if (response.data.status === 200) {
          console.log('Checkout data fetched successfully:', response.data)
          setCheckoutData(response.data.data)
          console.log('Checkout data:', response.data.data)
          console.log('Checkout summary:', checkoutData)
        } else {
          console.error('Failed to fetch checkout data:', response.data.message)
          setError(response.data.message || 'Failed to fetch checkout data')
        }
      } catch (error) {
        console.error('Error fetching checkout data:', error)
        setError('Failed to load checkout data. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchCheckoutData()
  }, [router, searchParams])

  const handleBackToCart = () => {
    router.push('/cart')
  }

  if (loading) {
    return <Loader />
  }

  if (error) {
    return (
      <Box className='flex flex-col items-center justify-center min-h-screen'>
        <Typography variant='h6' className='mb-4 text-red-600'>
          {error}
        </Typography>
        <Button variant='contained' onClick={handleBackToCart}>
          Return to Cart
        </Button>
      </Box>
    )
  }

  if (!checkoutData) {
    return (
      <Box className='flex flex-col items-center justify-center min-h-screen'>
        <Typography variant='h6' className='mb-4'>
          No checkout data found
        </Typography>
        <Button variant='contained' onClick={handleBackToCart}>
          Return to Cart
        </Button>
      </Box>
    )
  }

  return (
    <Box className='min-h-screen'>
      <CheckoutController vendorId={checkoutData.vendor.id} orderDetails={checkoutData} onClose={handleBackToCart} />
    </Box>
  )
}

export default CheckoutPage
