import React from 'react'

import { Card, CardContent, Avatar, Typography, Box, IconButton } from '@mui/material'

import VendorRating from '@/components/rating/VendorRating'

export default function StoreCard({ store }) {
  // Calculate time based on distance and 40 km/h speed
  const calculateTravelTime = distance => {
    if (!distance) return null

    // Extract numeric value from distance string (e.g., "5.2 km" -> 5.2)
    const distanceValue = parseFloat(distance.toString().replace(/[^\d.]/g, ''))

    if (isNaN(distanceValue)) return null

    // Calculate time in hours (distance in km / speed in km/h)
    const timeInHours = distanceValue / 40

    // Convert to minutes and round to 1 decimal place
    const timeInMinutes = Math.round(timeInHours * 60 * 10) / 10

    return timeInMinutes
  }

  const calculatedTime = calculateTravelTime(store.distance)

  return (
    <Card
      sx={{ width: '100%' }}
      className='flex items-center justify-between p-3 shadow border border-gray-200 rounded-xl mx-2 mb-4'
    >
      <Box className='flex items-center gap-3'>
        <Avatar
          src={store.logo && store.logo !== 'null' ? `${store.logo}` : `asset/shop.png`}
          alt={store.name || 'Shop Logo'}
          className='w-12 h-12'
        />

        <Box>
          {store.opensAt && (
            <Typography variant='body2' className='text-deligo-600 font-semibold'>
              Opens at {store.opensAt}
            </Typography>
          )}
          <Box className='flex items-center gap-1'>
            <i className='ri-store-2-line text-lg text-gray-800 dark:text-white'></i>
            <Typography variant='subtitle1' className='font-semibold text-gray-800 dark:text-white'>
              {store.name}
            </Typography>
          </Box>
          <Box className='flex items-center gap-2'>
            <Typography variant='body2' className='text-gray-400'>
              {store.status}
            </Typography>
            {store.distance && (
              <Typography variant='body2' className='text-deligo-600 font-medium'>
                • {store.distance}
              </Typography>
            )}
            {calculatedTime && calculatedTime > 0 && (
              <Typography variant='body2' className='text-green-600 font-medium'>
                • {calculatedTime} min
              </Typography>
            )}
          </Box>
          <VendorRating
            vendorId={store.vendorId}
            //userId={userId}
            vendorName={store.storeName}
            compact={true}
            allowRating={false}
            showIndividualRatings={true}
            maxRatingsToShow={5}
          />
          {/* <Typography variant='body2' className='text-gray-400 dark:text-yellow-500'>
            {store.deliveryFee}
          </Typography> */}
        </Box>
      </Box>
      {/* <IconButton>
        <i className='ri-heart-line text-xl text-gray-600 hover:text-red-500'></i>
      </IconButton> */}
    </Card>
  )
}
