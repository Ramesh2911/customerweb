import { NextResponse } from 'next/server'

import bcryptjs from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { createConnection } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    const body = await req.json()
    const { userEmail, password } = body

    if (!userEmail || !password) {
      return new Response(JSON.stringify({ error: 'Email and password are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const db = await createConnection()

    /*  const sql = `SELECT hr_users.*, hr_addresses.id AS address_id, hr_addresses.you_are_here, hr_addresses.house as address_name , hr_addresses.lat as user_latitude , hr_addresses.lng as user_longitude FROM hr_users LEFT JOIN hr_addresses ON hr_users.id = hr_addresses.user_id WHERE hr_users.role_id = '3' AND hr_users.is_active = 'Y' AND hr_addresses.is_active = '1' AND hr_users.email = ?`
    const [rows] = await db.query(sql, [userEmail])
 */

    const sql = `
SELECT 
  hr_users.*,
  hr_addresses.id AS address_id,
  hr_addresses.you_are_here,
  hr_addresses.house AS address_name,
  hr_addresses.lat AS user_latitude,
  hr_addresses.lng AS user_longitude
FROM hr_users
LEFT JOIN hr_addresses 
  ON hr_users.id = hr_addresses.user_id 
  AND hr_addresses.is_active = '1'
WHERE hr_users.role_id = '3' 
  AND hr_users.is_active = 'Y'
  AND hr_users.email = ?
`

    const [rows] = await db.query(sql, [userEmail])

    //console.log('Login query result11:', rows)

    if (!rows || rows.length === 0) {
      return new Response(JSON.stringify({ error: 'User does not exist' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const user = rows[0]
    const validPassword = await bcryptjs.compare(password, user.password)

    if (!validPassword) {
      return new Response(JSON.stringify({ error: 'Invalid password' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    // if (!user.is_verified) {
    //   return NextResponse.json(
    //     {
    //       success: false,
    //       message: 'Please verify your email before logging in.',
    //       redirectTo: `/verify-otp?user_id=${user.id}`
    //     },
    //     { status: 403 }
    //   )
    // }

    //console.log('User Data:', user)

    const tokenData = {
      userID: user.id,
      userEmail: user.email,
      userMobile: user.mobile,
      userFullname: `${user.prefix} ${user.first_name} ${user.last_name}`,
      userFirstName: user.first_name,
      userLastName: user.last_name,
      userPrefix: user.prefix,
      userLatitude: user.user_latitude,
      userLongitude: user.user_longitude,
      userProfilePicture: user.profile_picture,
      userAddress: user.address_name,
      userLoggedIn: true,
      userGoogleAPI: 'AIzaSyCZ1jixNYbSRM21Uq82a6KXNO_FSpLUwaQ',
      userPostalCode: user.postal_code
    }

    const now = new Date()
    const midnight = new Date()

    midnight.setHours(24, 0, 0, 0)
    const expiresIn = Math.floor((midnight - now) / 1000)

    const token = jwt.sign(tokenData, process.env.JWT_TOKEN_SECRET, { expiresIn })

    // Set cookie header for Next.js API route (Edge/Node Response)
    const response = new Response(
      JSON.stringify({
        message: 'Login successful',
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
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
