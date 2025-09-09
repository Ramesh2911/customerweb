import React from 'react'

import Link from 'next/link'

import { Box, Container, Typography, Grid, IconButton } from '@mui/material'

import Logo from '@components/layout/shared/Logo'

export default function Footer() {
  const informationLinks = [
    { label: 'Become a Partner', href: '/vendor' },

    // { label: 'Affiliate Program', href: '/affiliate' },
    { label: 'Privacy Policy', href: '/privacy-policy' }

    // { label: 'Our Suppliers', href: '/suppliers' },
    // { label: 'Extended Plan', href: '/plans' },
    // { label: 'Community', href: '/community' }
  ]

  const customerSupportLinks = [
    // { label: 'Help Center', href: '/help' },
    // { label: 'Contact Us', href: '/contact' },
    // { label: 'Report Abuse', href: '/report-abuse' },
    // { label: 'Submit and Dispute', href: '/submit-dispute' },
    { label: 'Terms & Conditions', href: '/terms-conditions' },
    { label: 'Return & Refund Policy', href: '/return-refund-policy' },
    { label: 'Online Shopping', href: '/' }
  ]

  const myAccountLinks = [
    { label: 'My Account', href: '/account' },
    { label: 'Order History', href: '/orders' },
    { label: 'Shopping Cart', href: '/cart' },
    { label: 'Wishlist', href: '/wishlist' }
  ]

  const categoriesLinks = [
    { label: 'Grocery', href: '/grocery' },
    { label: 'Food', href: '/food' },
    { label: 'Pharmacy', href: '/pharmacy' },
    { label: 'Electronics', href: '/electronics' }
  ]

  return (
    <Box className=' bg-gray-100 dark:bg-violet-900 dark:bg-opacity-30 py-10 px-6'>
      <Grid container spacing={4}>
        {/* Company Info */}
        <Grid item xs={12} md={4}>
          {/* <Typography variant='h6' className='text-pink-600 font-bold'>
              DeliGo
            </Typography> */}
          <Link href='/'>
            <Logo />
          </Link>
          <Typography className=' mt-2 '>We're Grocery Shop, an innovative team of food suppliers.</Typography>

          <Box className='mt-4 space-y-2 text-sm text-gray-700 dark:text-slate-50'>
            <Box className='flex items-center gap-2'>
              <i className='ri-map-pin-line text-pink-500 text-lg'></i>
              Avenida do Brasil 43 6DTO 1700-062 Lisbon
            </Box>
            <Box className='flex items-center gap-2'>
              <i className='ri-phone-line text-pink-500 text-lg'></i>
              +351 920 136 680
            </Box>
            <Box className='flex items-center gap-2'>
              <i className='ri-mail-line text-pink-500 text-lg'></i>
              geral.deligo@gmail.com
            </Box>
          </Box>
        </Grid>

        {/* Information */}
        <Grid item xs={6} md={2}>
          <Typography variant='subtitle1' fontWeight={600}>
            Information
          </Typography>
          {informationLinks.map(item => (
            <Link key={item.label} href={item.href} underline='none' className='block  mt-2 hover:text-pink-600'>
              {item.label}
            </Link>
          ))}
        </Grid>

        {/* Customer Support */}
        <Grid item xs={6} md={2}>
          <Typography variant='subtitle1' fontWeight={600}>
            Customer Support
          </Typography>
          {customerSupportLinks.map(item => (
            <Link
              key={item.label}
              href={item.href}
              underline='none'
              className='block  mt-2 hover:text-pink-600'
              target='_blank'
            >
              {item.label}
            </Link>
          ))}
        </Grid>

        {/* My Account */}
        <Grid item xs={6} md={2}>
          <Typography variant='subtitle1' fontWeight={600}>
            My Account
          </Typography>
          {myAccountLinks.map(item => (
            <Link key={item.label} href={item.href} underline='none' className='block  mt-2 hover:text-pink-600'>
              {item.label}
            </Link>
          ))}
        </Grid>

        {/* Daily Groceries */}
        <Grid item xs={6} md={2}>
          <Typography variant='subtitle1' fontWeight={600}>
            Categories
          </Typography>
          {categoriesLinks.map(item => (
            <Link key={item.label} href={item.href} underline='none' className='block  mt-2 hover:text-pink-600'>
              {item.label}
            </Link>
          ))}
        </Grid>
      </Grid>

      {/* App & Social Media Section */}
      <Box className='mt-10 flex flex-col md:flex-row md:items-center justify-between'>
        {/* App download */}
        <Box>
          <Typography variant='h6'>Shop on The Go</Typography>
          <Typography className=' mt-1'>Deligopt App is available. Get it now</Typography>

          <Box className='flex gap-3 mt-4'>
            <img src='/images/store-img1.png' alt='Google Play' className='h-10' />
            <img src='/images/store-img2.png' alt='App Store' className='h-10' />
          </Box>
        </Box>

        {/* Social Icons */}
        <Box className='flex gap-3 mt-6 md:mt-0'>
          <IconButton
            component='a'
            href='https://www.facebook.com/share/15ydmdojHk/'
            target='_blank'
            rel='noopener noreferrer'
            className='bg-pink-500 text-white hover:bg-pink-600'
          >
            <i className='ri-facebook-fill text-lg'></i>
          </IconButton>
          <IconButton
            component='a'
            href='https://www.instagram.com/deligo.pt'
            target='_blank'
            rel='noopener noreferrer'
            className='bg-pink-500 text-white hover:bg-pink-600'
          >
            <i className='ri-instagram-line text-lg'></i>
          </IconButton>
          <IconButton
            component='a'
            href='https://www.tiktok.com/@deligo.pt'
            target='_blank'
            rel='noopener noreferrer'
            className='bg-pink-500 text-white hover:bg-pink-600'
          >
            <i className='ri-tiktok-line text-lg'></i>
          </IconButton>
        </Box>
      </Box>
    </Box>
  )
}
