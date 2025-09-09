import React from 'react'

import { Card, CardMedia, CardContent, Typography, Box } from '@mui/material'

export default function CardItem({ item }) {
  return (
    <Card sx={{ width: '99%' }} className='rounded-xl shadow-lg overflow-hidden mb-5 mx-2'>
      <CardMedia component='img' height='140' image={`asset${item.image}`} alt={item.title} />
      <CardContent>
        <Typography variant='h6' component='div' className='dark:text-deligo-50'>
          {item.title}
        </Typography>
        <Box className='text-sm gap-2 mt-2'>
          <Box className='flex flex-wrap items-center font-semibold'>
            <i className='ri-star-fill text-yellow-500 text-base mr-2'></i>
            <span>
              {item.rating} ({item.reviews}+) Reviews
            </span>
          </Box>
          <Box className='flex flex-wrap justify-start items-center my-3'>
            <Box className='flex flex-wrap items-center mr-3'>
              <i className='ri-map-pin-line text-base mr-2'></i>
              <span>{item.distance} </span>
            </Box>
            <Box className='flex flex-wrap items-center '>
              <i className='ri-time-line text-base mr-2'></i>
              <span>{item.time} </span>
            </Box>
          </Box>
        </Box>
        <Typography variant='body2' className='text-deligo-600 font-semibold dark:text-deligo-50  mt-2'>
          {item.delivery}
        </Typography>
      </CardContent>
    </Card>
  )
}
