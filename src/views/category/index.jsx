import Link from 'next/link'

import Grid from '@mui/material/Grid'

// ...other imports
import { Divider, Box, Typography, Button } from '@mui/material'

import CategorySlider from '@components/slider/sliderOne'

import CategoryCard from '@/components/card-statistics/categoryCard'

import ShopCard from '@/components/card-statistics/cardTwo'

import StoreCard from '@/components/card-statistics/storeCard'

const DashboardAnalytics = ({ categoryList, groceryList, allStores }) => {
  return (
    <Grid container spacing={4}>
      {categoryList && categoryList.length > 0 && (
        <Grid item xs={12}>
          {/* Wrapper to prevent overflow and apply padding */}
          <Box className='flex items-center mb-4'>
            <Typography variant='h5' className='font-semibold pr-4 whitespace-nowrap'>
              Categories
            </Typography>
            <Divider sx={{ flexGrow: 1, height: 2, bgcolor: 'divider' }} />
          </Box>

          <Box
            sx={{
              width: '100%',
              overflowX: 'hidden',
              px: { xs: 0, sm: 2, md: 4 }
            }}
          >
            {categoryList.length > 6 ? (
              <CategorySlider>
                {categoryList.map((item, index) => (
                  <div key={index}>
                    <CategoryCard item={item} />
                  </div>
                ))}
              </CategorySlider>
            ) : (
              <div className='flex flex-wrap lg:justify-start sm:justify-center p-2'>
                {categoryList.map((item, index) => (
                  <div key={index} className='p-2'>
                    <CategoryCard item={item} />
                  </div>
                ))}
              </div>
            )}
          </Box>
        </Grid>
      )}
      <Grid item xs={12}>
        <Box className='flex items-center mt-5 mb-5'>
          <Typography variant='h5' className='font-semibold pr-4 whitespace-nowrap'>
            Stores Near You
          </Typography>
          <Divider sx={{ flexGrow: 1, height: 2, bgcolor: 'divider' }} />
        </Box>

        {/* <Box className='mt-4 p-4 shadow-[inset_0px_4px_6px_0px_rgba(0,_0,_0,_0.2)] rounded-lg mb-5'>
          <Box className='flex items-center mb-4'>
            <Typography variant='h5' className='font-semibold ml-4 pr-4 whitespace-nowrap'>
              Restaurants
            </Typography>
            <Divider sx={{ flexGrow: 1, height: 2, bgcolor: 'divider' }} />
          </Box>
          <Box
            sx={{
              width: '100%',
              overflowX: 'hidden',
              px: { xs: 0, sm: 2, md: 0 }
            }}
          >
            <div className='flex flex-wrap justify-start p-2'>
              {resturantList.map((item, index) => (
                <ShopCard key={index} item={item} />
              ))}
            </div>
            <div className='text-right w-full'>
              <Button variant='text'>View All</Button>
            </div>
          </Box>
        </Box> */}

        {groceryList && groceryList.length > 0 ? (
          <Box className='my-3 p-4 rounded-lg mb-5'>
            <Box
              sx={{
                width: '100%',
                overflowX: 'hidden',
                px: { xs: 0, sm: 2, md: 0 }
              }}
            >
              <div className='flex flex-wrap lg:justify-start sm:justify-center p-2'>
                {groceryList.map((item, index) => {
                  // Create a URL-safe store slug with encoded vendor ID
                  const storeName = (item.title || item.name || 'store')
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9-]/g, '')

                  const encodedVendorId = btoa(item.vendorId || item.id || index.toString()) // Base64 encode the vendor ID
                  const storeSlug = `${storeName}-${encodedVendorId}`

                  return (
                    <Link
                      sx={{
                        width: { xs: 'auto', sm: '48%', md: '32%', lg: '24%' }
                      }}
                      key={index}
                      href={`/store/${storeSlug}`}
                      className='mr-4'
                      target='_blank'
                    >
                      <ShopCard item={item} />
                    </Link>
                  )
                })}
              </div>
            </Box>
            {/* <div className='text-right w-full'>
              <Button variant='text'>View All</Button>
            </div> */}
          </Box>
        ) : (
          <Box className='my-4 p-6 rounded-xl mb-8 text-center border border-dashed border-gray-300 dark:border-gray-700 bg-slate-50/60 dark:bg-slate-800/20'>
            <Box mb={2}>
              <i className='ri-store-3-line' style={{ fontSize: '3rem', color: '#9e9e9e' }} />
            </Box>
            <Typography variant='h6' className='font-semibold mb-1' color='text.primary'>
              No stores available
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              We&apos;re working to bring more stores to your area. Please check back later.
            </Typography>
          </Box>
        )}
      </Grid>
      <Grid item xs={12}>
        <Box className='flex items-center mt-2 mb-5'>
          <Typography variant='h5' className='font-semibold pr-4 whitespace-nowrap'>
            All Stores
          </Typography>
          <Divider sx={{ flexGrow: 1, height: 2, bgcolor: 'divider' }} />
        </Box>

        {allStores && allStores.length > 0 ? (
          <div className='flex flex-wrap justify-start p-2'>
            {allStores.map((item, index) => {
              const storeName = (item.title || item.name || 'store')
                .toLowerCase()
                .replace(/\s+/g, '-')
                .replace(/[^a-z0-9-]/g, '')

              // Use URL-safe Base64 encoding to prevent URL issues
              const vendorIdToEncode = item.vendorId || item.id || index.toString()

              const encodedVendorId = btoa(vendorIdToEncode).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')

              const storeSlug = `${storeName}-${encodedVendorId}`

              return (
                <Link
                  sx={{
                    width: { xs: '100%', sm: '100%', md: '32%', lg: '24%' }
                  }}
                  key={index}
                  href={`/store/${storeSlug}`}
                  className='mr-4'
                  target='_blank'
                >
                  <StoreCard key={index} store={item} />
                </Link>
              )
            })}
          </div>
        ) : (
          <Box className='my-4 p-6 rounded-xl mb-8 text-center border border-dashed border-gray-300 dark:border-gray-700 bg-slate-50/60 dark:bg-slate-800/20'>
            <Box mb={2}>
              <i className='ri-store-3-line' style={{ fontSize: '3rem', color: '#9e9e9e' }} />
            </Box>
            <Typography variant='h6' className='font-semibold mb-1' color='text.primary'>
              No stores available
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              We&apos;re working to bring more stores to your area. Please check back later.
            </Typography>
          </Box>
        )}

        {/* <div className='text-right w-full'>
            <Button variant='text'>View All</Button>
          </div> */}
      </Grid>
    </Grid>
  )
}

export default DashboardAnalytics
