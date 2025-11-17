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

    const [rows] = await db.query(`SELECT \`address\`,\`latitude\`,\`longitude\` FROM \`hr_users\` WHERE \`id\`=?`, [
      userId
    ])

    //console.log('Fetched vendor address:', rows)

    if (rows.length === 0) {
      return NextResponse.json(
        {
          status: 200,
          message: 'No vendor address found',
          data: null
        },
        { status: 200 }
      )
    }

    // Map vendor address to a consistent format
    const vendorAddress = rows[0]

    const mappedAddress = {
      address: vendorAddress.address || null,
      latitude: vendorAddress.latitude || null,
      longitude: vendorAddress.longitude || null
    }

    return NextResponse.json(
      {
        status: 200,
        message: 'Vendor address fetched successfully',
        data: mappedAddress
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
