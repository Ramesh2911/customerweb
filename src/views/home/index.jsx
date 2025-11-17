import Link from 'next/link'

import Grid from '@mui/material/Grid'

import { Divider, Box, Typography, Button } from '@mui/material'

import useMediaQuery from '@mui/material/useMediaQuery'

import CategorySlider from '@components/slider/sliderOne'

import StoreSlider from '@components/slider/storeSlider'

import CategoryCard from '@/components/card-statistics/categoryCard'

import ShopCard from '@/components/card-statistics/cardTwo'

import ShopCardSlider from '@/components/card-statistics/shopCardSlider'

const DashboardAnalytics = ({ categoryList, groceryList, resturantList }) => {
  // console.log('DashboardAnalytics - Categories:', categoryList)
  // console.log('DashboardAnalytics - Grocery Shops:', groceryList)
  // console.log('DashboardAnalytics - Restaurants:', resturantList)

  const isMobile = useMediaQuery('(max-width:600px)')

  return (
    <Grid container spacing={4}>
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
          <CategorySlider>
            {categoryList.map((item, index) => (
              <div key={index}>
                <CategoryCard item={item} />
              </div>
            ))}
          </CategorySlider>
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Box className='flex items-center mt-5 mb-5'>
          <Typography variant='h5' className='font-semibold pr-4 whitespace-nowrap'>
            Shops Near You
          </Typography>
          <Divider sx={{ flexGrow: 1, height: 2, bgcolor: 'divider' }} />
        </Box>
        <Box className='my-3 p-4 shadow-[inset_1px_1px_20px_3px_rgba(0,_0,_0,_0.2)] rounded-lg mb-5'>
          {' '}
          <Box className='flex items-center mb-4'>
            <Typography variant='h5' className='font-semibold ml-4 pr-4 whitespace-nowrap dark:text-slate-50'>
              Grocery Shops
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
            {isMobile ? (
              <StoreSlider>
                {groceryList.map((item, index) => {
                  const storeName = (item.title || item.name || 'store')
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9-]/g, '')

                  const vendorIdToEncode = item.vendorId || item.id || index.toString()

                  const encodedVendorId = btoa(vendorIdToEncode)
                    .replace(/\+/g, '-')
                    .replace(/\//g, '_')
                    .replace(/=/g, '')

                  const storeSlug = `${storeName}-${encodedVendorId}`

                  return (
                    <Link key={index} href={`/store/${storeSlug}`} target='_blank' className='px-3'>
                      <ShopCardSlider item={item} />
                    </Link>
                  )
                })}
              </StoreSlider>
            ) : (
              <div className='flex flex-wrap justify-start sm:justify-center p-2'>
                {groceryList.map((item, index) => {
                  const storeName = (item.title || item.name || 'store')
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9-]/g, '')

                  const vendorIdToEncode = item.vendorId || item.id || index.toString()

                  const encodedVendorId = btoa(vendorIdToEncode)
                    .replace(/\+/g, '-')
                    .replace(/\//g, '_')
                    .replace(/=/g, '')

                  const storeSlug = `${storeName}-${encodedVendorId}`

                  return (
                    <Link
                      //sx={{ width: '20%' }}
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
            )}
          </Box>
          <div className='text-right w-full '>
            <Link
              href={`/view-all/grocery-${btoa('2').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')}`}
              target='_blank'
            >
              <Button variant='text' className='dark:text-deligo-400'>
                View All
              </Button>
            </Link>
          </div>
        </Box>

        <Box className='mt-4 p-4 shadow-[inset_1px_1px_20px_3px_rgba(0,_0,_0,_0.2)] rounded-lg mb-5'>
          <Box className='flex items-center mb-4'>
            <Typography variant='h5' className='font-semibold ml-4 pr-4 whitespace-nowrap dark:text-slate-50'>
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
            {isMobile ? (
              <StoreSlider>
                {resturantList.map((item, index) => {
                  const storeName = (item.title || item.name || 'store')
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9-]/g, '')

                  const vendorIdToEncode = item.vendorId || item.id || index.toString()

                  const encodedVendorId = btoa(vendorIdToEncode)
                    .replace(/\+/g, '-')
                    .replace(/\//g, '_')
                    .replace(/=/g, '')

                  const storeSlug = `${storeName}-${encodedVendorId}`

                  return (
                    <Link key={index} href={`/store/${storeSlug}`} target='_blank' className='px-3'>
                      <ShopCardSlider item={item} />
                    </Link>
                  )
                })}
              </StoreSlider>
            ) : (
              <div className='flex flex-wrap justify-start sm:justify-center p-2'>
                {resturantList.map((item, index) => {
                  const storeName = (item.title || item.name || 'store')
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^a-z0-9-]/g, '')

                  const vendorIdToEncode = item.vendorId || item.id || index.toString()

                  const encodedVendorId = btoa(vendorIdToEncode)
                    .replace(/\+/g, '-')
                    .replace(/\//g, '_')
                    .replace(/=/g, '')

                  const storeSlug = `${storeName}-${encodedVendorId}`

                  return (
                    <Link
                      sx={{ width: '24%' }}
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
            )}
            <div className='text-right w-full'>
              <Link
                href={`/view-all/restaurants-${btoa('1').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')}`}
                target='_blank'
              >
                <Button variant='text' className='dark:text-deligo-400'>
                  View All
                </Button>
              </Link>
            </div>
          </Box>
        </Box>
      </Grid>
    </Grid>
  )
}

export default DashboardAnalytics
