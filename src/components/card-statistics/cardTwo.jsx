import React from 'react'

import { Card, CardMedia, CardContent, Typography, Box } from '@mui/material'

export default function CardItem({ item }) {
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

  const calculatedTime = calculateTravelTime(item.distance)

  return (
    <Card sx={{ width: '99%' }} className='rounded-xl shadow-lg overflow-hidden mb-5 mx-2'>
      <CardMedia component='img' height='140' image={`${item.image}`} alt={item.title} />
      <CardContent>
        <Typography variant='h6' component='div' className='dark:text-deligo-50'>
          {item.title}
        </Typography>
        <Box className='text-sm gap-2 mt-2'>
          <Box className='flex flex-wrap items-center font-semibold'>
            <i className='ri-star-fill text-yellow-500 text-base mr-2'></i>
            <span>
              {item.rating} ({item.reviews}+) Rating & Reviews
            </span>
          </Box>
          <Box className='flex flex-wrap justify-start items-center my-3'>
            <Box className='flex flex-wrap items-center mr-3'>
              <i className='ri-map-pin-line text-base mr-2'></i>
              <span>{item.distance} </span>
            </Box>
            <Box className='flex flex-wrap items-center '>
              <i className='ri-time-line text-base mr-2'></i>
              <span>{calculatedTime ? `${calculatedTime} min` : 'N/A'} </span>
            </Box>
          </Box>
        </Box>
        {/* <Typography variant='body2' className='text-deligo-600 font-semibold dark:text-deligo-50  mt-2'>
          {item.delivery}
        </Typography> */}
      </CardContent>
    </Card>
  )
}
