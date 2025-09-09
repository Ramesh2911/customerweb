// pages/index.js
import React from 'react'

import { Button, TextField, Typography, Box } from '@mui/material'

const PromoPage = () => {
  return (
    <div
      className='min-h-screen flex flex-col items-center justify-between text-white relative overflow-hidden bg-cover bg-center'
      style={{ backgroundImage: "url('/asset/deligo_bg.jpg')" }} // Replace with your image path
    >
      {/* Overlay for readability */}
      <div className='absolute inset-0 bg-[#dc3173]/80'></div>

      {/* Header */}
      <header className='relative w-full py-4 px-6 flex justify-between items-center z-10'>
        <Typography variant='h6' className='font-bold tracking-wide'>
          <i className='ri-heart-line mr-2'></i> Promo Offer
        </Typography>
        <nav className='flex gap-6 text-sm font-medium'>
          <a href='#' className='hover:underline'>
            Home
          </a>
          <a href='#' className='hover:underline'>
            About
          </a>
          <a href='#' className='hover:underline'>
            Contact
          </a>
        </nav>
      </header>

      {/* Content Area */}
      <main className='relative flex flex-col items-center justify-center text-center px-6 py-12 z-10'>
        <Typography variant='h3' className='font-extrabold leading-tight text-white drop-shadow-md'>
          Your first <br /> first order <br /> is on us
        </Typography>

        {/* Input field styled like banner */}
        <Box className='flex items-center bg-white rounded-full shadow-lg mt-6 mb-4 w-full max-w-md overflow-hidden'>
          <TextField
            placeholder='Enter delivery address'
            variant='outlined'
            size='small'
            fullWidth
            InputProps={{
              className: 'px-4 py-2',
              style: { border: 'none' }
            }}
          />
          <Button variant='contained' className='bg-[#dc3173] hover:bg-pink-700 rounded-full shadow-md px-6 py-2'>
            <i className='ri-arrow-right-line text-lg'></i>
          </Button>
        </Box>

        <Button
          variant='contained'
          className='bg-[#dc3173] hover:bg-pink-700 rounded-full px-8 py-3 text-white font-semibold shadow-lg'
        >
          Sign In for saved address / Sign Up
        </Button>
      </main>

      {/* Footer */}
      <footer className='relative w-full py-6 text-center text-sm text-white opacity-80 z-10'>
        <p>© {new Date().getFullYear()} Promo App | Built with ❤️ using React, MUI & Tailwind</p>
      </footer>
    </div>
  )
}

export default PromoPage
