import React from 'react'

import { Card, CardContent, Avatar, Typography, Box, IconButton } from '@mui/material'

export default function StoreCard({ store }) {
  return (
    <Card
      sx={{ width: '100%' }}
      className='flex items-center justify-between p-3 shadow border border-gray-200 rounded-xl mx-2 mb-4'
    >
      <Box className='flex items-center gap-3'>
        <Avatar
          src={store.logo && store.logo !== 'null' ? `asset${store.logo}` : `asset/shop.png`}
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
            {store.time && store.time !== 0 && (
              <Typography variant='body2' className='text-green-600 font-medium'>
                • {store.time} min
              </Typography>
            )}
          </Box>
          <Typography variant='body2' className='text-gray-400 dark:text-yellow-500'>
            {store.deliveryFee}
          </Typography>
        </Box>
      </Box>
      {/* <IconButton>
        <i className='ri-heart-line text-xl text-gray-600 hover:text-red-500'></i>
      </IconButton> */}
    </Card>
  )
}
