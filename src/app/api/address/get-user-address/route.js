import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('id')

    if (!userId) {
      return NextResponse.json({ status: 400, message: 'Missing user ID' }, { status: 400 })
    }

    const db = await createConnection()

    const [rows] = await db.query(
      `
      SELECT a.*, t.type AS typeLabel, c.name AS country_label 
      FROM hr_addresses a
      LEFT JOIN hr_address_type t ON t.id = a.type
      LEFT JOIN hr_countries c ON c.id = a.country_code
      WHERE a.user_id = ? 
      ORDER BY a.created_time DESC
      `,
      [userId]
    )

    console.log('Fetched addresses:', rows)

    if (rows.length === 0) {
      return NextResponse.json(
        {
          status: 200,
          message: 'No addresses found',
          data: []
        },
        { status: 200 }
      )
    }

    // Map addresses to a consistent format
    const mappedAddresses = rows.map(addr => ({
      id: addr.id,
      user_id: addr.user_id,
      type: addr.type,
      typeLabel: addr.typeLabel || 'Address',
      house: addr.house || '',
      street: addr.street || '',
      city: addr.city || '',
      district: addr.district || '',
      postal_code: addr.postal_code || '',
      country_code: addr.country_code || '',
      country_label: addr.country_label || '',
      region_id: addr.region_id || '',
      lat: addr.lat || null,
      lng: addr.lng || null,
      created_time: addr.created_time,
      modified_time: addr.modified_time
    }))

    return NextResponse.json(
      {
        status: 200,
        message: 'Addresses fetched successfully',
        data: mappedAddresses
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching addresses:', error)

    return NextResponse.json(
      {
        status: 500,
        message: 'Failed to fetch addresses',
        error: error.message
      },
      { status: 500 }
    )
  }
}

export async function OPTIONS(request) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  })
}
