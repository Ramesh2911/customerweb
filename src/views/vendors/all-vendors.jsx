import Link from 'next/link'

import Grid from '@mui/material/Grid'

// ...other imports
import { Divider, Box, Typography, Button } from '@mui/material'

import CategorySlider from '@components/slider/sliderOne'

import CategoryCard from '@/components/card-statistics/categoryCard'

import ShopCard from '@/components/card-statistics/cardTwo'

import StoreCard from '@/components/card-statistics/storeCard'

import Loader from '@/components/loader'

const DashboardAnalytics = ({ allStores = [], categoryId, categoryName, loading = false }) => {
  console.log('All Stores:', allStores)

  // Get category name for display - prefer the name from URL slug, fallback to mapping
  const getCategoryName = (catId, nameFromSlug) => {
    if (nameFromSlug) {
      return `${nameFromSlug} - All Vendors`
    }

    const categoryMap = {
      1: 'Restaurants',
      2: 'Grocery Stores',
      3: 'Pharmacies',
      4: 'Electronics'
    }

    return `${categoryMap[catId] || `Category ${catId}`} - All Vendors`
  }

  const displayName = getCategoryName(categoryId, categoryName)

  // Ensure allStores is an array
  const storeList = Array.isArray(allStores) ? allStores : []

  console.log('Store List:', storeList)

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        <Box className='flex items-center mt-2 mb-5'>
          <Typography variant='h5' className='font-semibold pr-4 whitespace-nowrap'>
            {displayName}
          </Typography>
          <Divider sx={{ flexGrow: 1, height: 2, bgcolor: 'divider' }} />
        </Box>

        <Box
          sx={{
            width: '100%',
            overflowX: 'hidden',
            px: { xs: 0, sm: 2, md: 0 }
          }}
          className='my-3 p-4 rounded-lg mb-5'
        >
          {loading ? (
            <Box className='text-center py-8'>
              <Box>
                <Loader />
              </Box>
              <Typography variant='h5' color='text.secondary' className='mt-2 font-semibold'>
                Loading All Stores...
              </Typography>
            </Box>
          ) : storeList.length > 0 ? (
            <div className='flex flex-wrap justify-start p-2'>
              {storeList.map((item, index) => {
                const storeName = (item.title || item.name || 'store')
                  .toLowerCase()
                  .replace(/\s+/g, '-')
                  .replace(/[^a-z0-9-]/g, '')

                // Use URL-safe Base64 encoding to prevent URL issues
                const vendorIdToEncode = item.vendorId || item.id || index.toString()

                const encodedVendorId = btoa(vendorIdToEncode).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')

                const storeSlug = `${storeName}-${encodedVendorId}`

                return (
                  <Link sx={{ width: '24%' }} key={index} href={`/store/${storeSlug}`} className='mr-4' target='_blank'>
                    <StoreCard key={index} store={item} />
                  </Link>
                )
              })}
            </div>
          ) : (
            <Box className='text-center py-8'>
              <Typography variant='h6' color='text.secondary'>
                No vendors found for this category.
              </Typography>
              <Typography variant='body2' color='text.secondary' className='mt-2'>
                Please try again later or check other categories.
              </Typography>
            </Box>
          )}
        </Box>
      </Grid>
    </Grid>
  )
}

export default DashboardAnalytics
