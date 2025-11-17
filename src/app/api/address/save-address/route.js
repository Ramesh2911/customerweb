import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  let db

  try {
    const body = await request.json()

    const { user_id, type, you_are_here, full_name, mobile, postal_code, country_code, lat, lng, address_line } = body

    // Validate required fields
    if (!user_id || !type || !lat || !lng || !full_name || !mobile || !address_line) {
      return NextResponse.json(
        {
          error: 'Missing required fields'
        },
        { status: 400 }
      )
    }

    db = await createConnection()

    // Insert address
    const [result] = await db.query(
      `INSERT INTO hr_addresses 
        (user_id, type, you_are_here, full_name, mobile, postal_code, country_code, 
         lat, lng, house, created_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        user_id,
        type,
        you_are_here || null,
        full_name || null,
        mobile || null,
        postal_code || '0', // Default to '0' if postal_code is null/empty
        country_code || null,
        lat,
        lng,
        address_line || null
      ]
    )

    return NextResponse.json(
      {
        message: 'Address saved successfully',
        success: true,
        address_id: result.insertId
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error saving address:', error)

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  })
}
