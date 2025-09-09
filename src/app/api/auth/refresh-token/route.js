import jwt from 'jsonwebtoken'

import { createConnection } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    let body

    try {
      body = await req.json()
    } catch (jsonError) {
      console.error('JSON parsing error:', jsonError)

      return new Response(JSON.stringify({ error: 'Invalid JSON in request body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    console.log('Received refresh token request with body:', body)

    const { user_id } = body

    if (!user_id) {
      return new Response(JSON.stringify({ error: 'User ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const db = await createConnection()

    // Get updated user data with active address
    const sql = `SELECT hr_users.*, 
                        hr_addresses.id AS address_id, 
                        hr_addresses.you_are_here, 
                        hr_addresses.house as address_name, 
                        hr_addresses.lat as user_latitude, 
                        hr_addresses.lng as user_longitude 
                 FROM hr_users 
                 LEFT JOIN hr_addresses ON hr_users.id = hr_addresses.user_id 
                 WHERE hr_users.id = ? 
                 AND hr_users.role_id = '3' 
                 AND hr_users.is_active = 'Y' 
                 AND (hr_addresses.is_active = '1' OR hr_addresses.is_active IS NULL)
                 LIMIT 1`

    const [rows] = await db.query(sql, [user_id])

    if (!rows || rows.length === 0) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const user = rows[0]

    // Create updated token data
    const tokenData = {
      userID: user.id,
      userEmail: user.email,
      userMobile: user.mobile,
      userFullname: `${user.prefix || ''} ${user.first_name} ${user.last_name}`.trim(),
      userFirstName: user.first_name,
      userLastName: user.last_name,
      userPrefix: user.prefix || '',
      userLatitude: user.user_latitude || null,
      userLongitude: user.user_longitude || null,
      userProfilePicture: user.profile_picture || null,
      userGoogleAPI: 'AIzaSyCZ1jixNYbSRM21Uq82a6KXNO_FSpLUwaQ',
      userLoggedIn: true
    }

    // Calculate token expiration (until midnight)
    const now = new Date()
    const midnight = new Date()

    midnight.setHours(24, 0, 0, 0)
    const expiresIn = Math.floor((midnight - now) / 1000)

    // Generate new JWT token
    const token = jwt.sign(tokenData, process.env.JWT_TOKEN_SECRET, { expiresIn })

    console.log('Token refreshed for user:', user.id)
    console.log('Updated token data:', tokenData)

    const response = new Response(
      JSON.stringify({
        message: 'Token refreshed successfully',
        success: true,
        tokenJwt: token,
        tokenData: JSON.stringify(tokenData)
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Set-Cookie': `token=${token}; HttpOnly; Path=/; Max-Age=${expiresIn}; SameSite=Strict`
        }
      }
    )

    return response
  } catch (error) {
    console.error('Error refreshing token:', error)

    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  })
}
