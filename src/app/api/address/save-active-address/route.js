import { NextResponse } from 'next/server'

import { executeTransaction } from '@/configs/dbConnect'

export async function POST(request) {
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

    console.log('🔍 save-active-address: Starting address save for user:', user_id)

    // Use transaction to ensure atomicity
    const queries = [
      {
        query: `INSERT INTO hr_addresses 
          (user_id, type, you_are_here, full_name, mobile, postal_code, country_code, 
           lat, lng, house, created_time)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        params: [
          user_id,
          type,
          you_are_here || null,
          full_name || null,
          mobile || null,
          postal_code || '0',
          country_code || null,
          lat,
          lng,
          address_line || null
        ]
      },
      {
        query: `UPDATE hr_addresses SET is_active = 0 WHERE user_id = ?`,
        params: [user_id]
      }
    ]

    console.log('🔍 save-active-address: Executing transaction...')

    const results = await executeTransaction(queries)
    const insertResult = results[0]

    // Activate the newly saved address (separate query after getting insertId)
    const activateQuery = {
      query: `UPDATE hr_addresses SET is_active = 1 WHERE id = ?`,
      params: [insertResult.insertId]
    }

    await executeTransaction([activateQuery])

    console.log('🔍 save-active-address: Address saved and activated with ID:', insertResult.insertId)

    return NextResponse.json(
      {
        message: 'Address saved and activated successfully',
        success: true,
        address_id: insertResult.insertId
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('🚨 save-active-address: Error saving address:', error)
    console.error('🚨 save-active-address: Error stack:', error.stack)

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
