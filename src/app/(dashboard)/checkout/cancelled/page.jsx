'use client'

import React from 'react'

import { useRouter } from 'next/navigation'

import { Box, Card, CardContent, Typography, Button, Alert } from '@mui/material'

const CheckoutCancelled = () => {
  const router = useRouter()

  const handleContinueShopping = () => {
    router.push('/')
  }

  const handleTryAgain = () => {
    router.back()
  }

  return (
    <Box className='min-h-screen bg-gray-50 py-8 px-4'>
      <Box className='max-w-2xl mx-auto'>
        {/* Cancelled Header */}
        <Card className='mb-6 shadow-lg'>
          <CardContent className='text-center p-8'>
            {/* <Box className='w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4'>
              <i className='ri-close-line text-3xl text-orange-600'></i>
            </Box> */}
            <Box className='w-20 h-20 flex items-center justify-center mx-auto mb-4'>
              <img src='/images/error.png' alt='Order Cancelled' className='w-20 h-20 object-contain' />
            </Box>
            <Typography variant='h4' className='font-bold text-orange-600 mb-2'>
              Payment Cancelled
            </Typography>
            <Typography variant='body1' className='text-gray-600 mb-4'>
              Your payment was cancelled. No charges have been made to your account.
            </Typography>
            <Typography variant='body2' className='text-gray-500'>
              Your cart items are still saved and ready when you are.
            </Typography>
          </CardContent>
        </Card>

        {/* Information Card */}
        <Card className='mb-6 shadow-lg'>
          <CardContent className='p-6'>
            <Typography variant='h6' className='font-semibold mb-4'>
              What happened?
            </Typography>

            <Alert severity='info' className='mb-4'>
              <Typography variant='body2'>
                <strong>Payment Process Cancelled:</strong> You cancelled the payment process before completion. This is
                completely normal and happens sometimes.
              </Typography>
            </Alert>

            <Box className='space-y-3'>
              <Box className='flex items-start gap-3 p-4 bg-blue-50 rounded-lg'>
                <i className='ri-information-line text-xl text-blue-600 mt-1'></i>
                <Box>
                  <Typography variant='subtitle2' className='font-semibold text-blue-700 mb-1'>
                    Your Cart is Safe
                  </Typography>
                  <Typography variant='body2' className='text-blue-600'>
                    All your selected items are still in your cart and will remain there for your next visit.
                  </Typography>
                </Box>
              </Box>

              <Box className='flex items-start gap-3 p-4 bg-green-50 rounded-lg'>
                <i className='ri-shield-check-line text-xl text-green-600 mt-1'></i>
                <Box>
                  <Typography variant='subtitle2' className='font-semibold text-green-700 mb-1'>
                    No Charges Applied
                  </Typography>
                  <Typography variant='body2' className='text-green-600'>
                    Your payment method was not charged. You can try again whenever you&apos;re ready.
                  </Typography>
                </Box>
              </Box>

              <Box className='flex items-start gap-3 p-4 bg-purple-50 rounded-lg'>
                <i className='ri-time-line text-xl text-purple-600 mt-1'></i>
                <Box>
                  <Typography variant='subtitle2' className='font-semibold text-purple-700 mb-1'>
                    Take Your Time
                  </Typography>
                  <Typography variant='body2' className='text-purple-600'>
                    There&apos;s no rush. You can complete your purchase whenever it&apos;s convenient for you.
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>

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
                onClick={handleTryAgain}
                className='flex-1'
                startIcon={<i className='ri-refresh-line'></i>}
                size='large'
              >
                Try Payment Again
              </Button>

              <Button
                variant='outlined'
                onClick={handleContinueShopping}
                className='flex-1'
                startIcon={<i className='ri-shopping-bag-line'></i>}
                size='large'
              >
                Continue Shopping
              </Button>
            </Box>

            <Box className='mt-4 p-4 bg-gray-50 rounded-lg'>
              <Typography variant='body2' className='text-gray-600 text-center'>
                Need help with your order? Contact our customer support at{' '}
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

export default CheckoutCancelled
