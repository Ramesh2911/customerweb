'use client'

import React, { useState, useEffect, useCallback } from 'react'

import Link from 'next/link'

import axios from 'axios'

import { Box, Typography, Paper, Grid, Card, CardContent, Button, Avatar, Chip, Divider } from '@mui/material'

import PageController from '@/components/controller/PageController'
import Loader from '@/components/loader'

// Dashboard stats component for logged in users
const DashboardStats = ({ stats, loading }) => {
  const statItems = [
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: 'ri-shopping-bag-line', color: 'primary' },
    { label: 'Wishlist Items', value: stats.wishlistItems || 0, icon: 'ri-heart-line', color: 'error' },
    { label: 'Addresses', value: stats.addresses || 0, icon: 'ri-map-pin-line', color: 'info' },
    { label: 'Account Points', value: stats.points || 0, icon: 'ri-medal-line', color: 'success' }
  ]

  if (loading) {
    return (
      <Box className='flex justify-center items-center min-h-[200px]'>
        <Loader />
      </Box>
    )
  }

  return (
    <Grid container spacing={3} className='mb-6'>
      {statItems.map((stat, index) => (
        <Grid item xs={6} sm={3} key={index}>
          <Card className='h-full'>
            <CardContent className='text-center'>
              <i className={`${stat.icon} text-3xl mb-2`} style={{ color: `var(--mui-palette-${stat.color}-main)` }} />
              <Typography variant='h4' className='font-bold mb-1'>
                {stat.value}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {stat.label}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}

// Quick actions component
const QuickActions = () => {
  const actions = [
    { label: 'Browse Products', href: '/products', icon: 'ri-shopping-cart-line', color: 'primary' },
    { label: 'My Orders', href: '/orders', icon: 'ri-file-list-line', color: 'info' },
    { label: 'My Wishlist', href: '/wishlist', icon: 'ri-heart-line', color: 'error' },
    { label: 'Account Settings', href: '/profile', icon: 'ri-settings-line', color: 'secondary' }
  ]

  return (
    <Box className='mb-6'>
      <Typography variant='h6' className='mb-3 font-semibold'>
        Quick Actions
      </Typography>
      <Grid container spacing={2}>
        {actions.map((action, index) => (
          <Grid item xs={6} sm={3} key={index}>
            <Link href={action.href} style={{ textDecoration: 'none' }}>
              <Card className='cursor-pointer hover:shadow-lg transition-shadow'>
                <CardContent className='text-center py-3'>
                  <i
                    className={`${action.icon} text-2xl mb-2`}
                    style={{ color: `var(--mui-palette-${action.color}-main)` }}
                  />
                  <Typography variant='body2' className='font-medium'>
                    {action.label}
                  </Typography>
                </CardContent>
              </Card>
            </Link>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}

// Logged in user dashboard view
const LoggedInDashboard = ({ userData, stats, loading, onRefresh }) => {
  return (
    <Paper sx={{ padding: 4, marginTop: 2 }}>
      {/* User Info Header */}
      <Box className='flex items-center mb-6'>
        <Avatar src={userData.userProfilePicture} sx={{ width: 80, height: 80, mr: 3 }}>
          {userData.userFullname?.charAt(0) || 'U'}
        </Avatar>
        <Box>
          <Typography variant='h4' className='font-semibold text-deligo-600 mb-1'>
            Welcome back, {userData.userFirstName || userData.userFullname || 'User'}!
          </Typography>
          <Typography variant='body1' color='text.secondary' className='mb-2'>
            {userData.userEmail}
          </Typography>
          <Chip label='Premium Member' color='primary' size='small' className='bg-deligo-600' />
        </Box>
      </Box>

      <Divider className='mb-6' />

      {/* Dashboard Stats */}
      <DashboardStats stats={stats} loading={loading} />

      {/* Quick Actions */}
      <QuickActions />

      {/* Recent Activity Section */}
      <Box>
        <Typography variant='h6' className='mb-3 font-semibold'>
          Recent Activity
        </Typography>
        <Card>
          <CardContent>
            <Typography variant='body2' color='text.secondary' className='text-center py-4'>
              No recent activity to show. Start shopping to see your activity here!
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Paper>
  )
}

// Guest user dashboard view
const GuestDashboard = () => {
  const features = [
    { title: 'Browse Products', description: 'Explore our wide range of products', icon: 'ri-shopping-cart-line' },
    { title: 'Special Offers', description: 'Check out our latest deals and discounts', icon: 'ri-price-tag-line' },
    { title: 'Store Locator', description: 'Find stores near your location', icon: 'ri-map-pin-line' },
    { title: 'Customer Support', description: '24/7 customer support available', icon: 'ri-customer-service-line' }
  ]

  return (
    <Paper sx={{ padding: 4, marginTop: 2 }}>
      <Box className='text-center mb-6'>
        <Typography variant='h3' className='font-bold text-deligo-600 mb-2'>
          Welcome to Deligo
        </Typography>
        <Typography variant='h6' color='text.secondary' className='mb-4'>
          Your one-stop shop for everything you need
        </Typography>
        <Box className='space-x-4'>
          <Link href='/login' style={{ textDecoration: 'none' }}>
            <Button variant='contained' size='large' className='bg-deligo-600 hover:bg-deligo-700'>
              Sign In
            </Button>
          </Link>
          <Link href='/register' style={{ textDecoration: 'none' }}>
            <Button variant='outlined' size='large' className='border-deligo-600 text-deligo-600 hover:bg-deligo-50'>
              Register
            </Button>
          </Link>
        </Box>
      </Box>

      <Divider className='mb-6' />

      {/* Features for guests */}
      <Typography variant='h5' className='mb-4 text-center font-semibold'>
        Explore Our Features
      </Typography>
      <Grid container spacing={3} className='mb-6'>
        {features.map((feature, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card className='h-full text-center hover:shadow-lg transition-shadow'>
              <CardContent>
                <i className={`${feature.icon} text-4xl text-deligo-600 mb-3`} style={{ display: 'block' }} />
                <Typography variant='h6' className='mb-2 font-semibold'>
                  {feature.title}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {feature.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Call to action */}
      <Box className='text-center bg-deligo-50 p-6 rounded-lg'>
        <Typography variant='h6' className='mb-2 font-semibold'>
          Ready to start shopping?
        </Typography>
        <Typography variant='body1' color='text.secondary' className='mb-4'>
          Create an account to track orders, save favorites, and get personalized recommendations.
        </Typography>
        <Link href='/products' style={{ textDecoration: 'none' }}>
          <Button variant='contained' size='large' className='bg-deligo-600 hover:bg-deligo-700'>
            Start Shopping
          </Button>
        </Link>
      </Box>
    </Paper>
  )
}

// Main content component for authenticated users
const DashboardContent = ({ userData, userId, isLoggedIn }) => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    wishlistItems: 0,
    addresses: 0,
    points: 0
  })

  const [loading, setLoading] = useState(false)

  // Fetch user dashboard stats
  const fetchDashboardStats = useCallback(async userIdParam => {
    if (!userIdParam) return

    try {
      setLoading(true)

      const response = await axios.get(`/api/dashboard/user-stats?userId=${userIdParam}`)

      if (response.data && response.data.success) {
        setStats(response.data.data || {})
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch stats when userId changes
  useEffect(() => {
    if (userId && isLoggedIn) {
      fetchDashboardStats(userId)
    }
  }, [userId, isLoggedIn, fetchDashboardStats])

  return (
    <LoggedInDashboard
      userData={userData}
      stats={stats}
      loading={loading}
      onRefresh={() => fetchDashboardStats(userId)}
    />
  )
}

const DashboardController = () => {
  return (
    <PageController
      requireAuth={false} // Allow both guest and logged in users
      guestView={GuestDashboard}
      pageName='Dashboard'
    >
      {props => {
        // Show guest dashboard for non-authenticated users
        if (!props.isLoggedIn) {
          return <GuestDashboard />
        }

        // Show authenticated dashboard for logged in users
        return <DashboardContent {...props} />
      }}
    </PageController>
  )
}

export default DashboardController
