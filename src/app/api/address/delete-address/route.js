import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  let db

  try {
    const body = await request.json()

    const { address_id } = body

    // Validate required fields
    if (!address_id) {
      return NextResponse.json(
        {
          error: 'Missing required fields'
        },
        { status: 400 }
      )
    }

    db = await createConnection()

    // Delete address
    const [result] = await db.query(`DELETE FROM hr_addresses WHERE id = ?`, [address_id])

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          error: 'Address not found'
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        message: 'Address deleted successfully'
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting address:', error)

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
