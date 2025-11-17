import { executeQuery } from '@/configs/dbConnect'

// Cache for address types to avoid repeated DB queries
let addressTypeCache = null
let lastCacheTime = 0
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  try {
    // Accept JSON body for address fetch
    const data = await request.json()

    // Check cache first
    const now = Date.now()

    if (addressTypeCache && now - lastCacheTime < CACHE_DURATION) {
      console.log('🚀 address-type: Returning cached data')

      return new Response(
        JSON.stringify({
          status: 200,
          message: 'Address types fetched from cache',
          data: addressTypeCache
        }),
        {
          status: 200
        }
      )
    }

    console.log('🔍 address-type: Fetching from database using executeQuery helper')

    // Use executeQuery helper which manages connections properly
    const result = await executeQuery(`SELECT * FROM hr_address_type`)

    // Update cache
    addressTypeCache = result
    lastCacheTime = now

    console.log('✅ address-type: Data cached for future requests')

    return new Response(
      JSON.stringify({
        status: 200,
        message: 'Address types fetched successfully',
        data: result
      }),
      {
        status: 200
      }
    )
  } catch (error) {
    console.error('🚨 address-type: Error:', error)

    return new Response(
      JSON.stringify({
        status: 500,
        message: 'Internal Server Error',
        error: error.message
      }),
      {
        status: 500
      }
    )
  }
}
