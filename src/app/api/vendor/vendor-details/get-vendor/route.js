import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

import { executeQuery } from '@/configs/dbConnect'

export async function POST(request) {
  try {
    const reqBody = await request.json()
    const { userId } = reqBody

    // Validate userId
    if (!userId) {
      return NextResponse.json({ success: false, message: 'User ID is required' }, { status: 400 })
    }

    const sql = 'SELECT * FROM hr_users WHERE id = ? AND role_id = 4' // Assuming role_id 4 is for vendors
    const rows = await executeQuery(sql, [userId])

    if (rows.length === 0) {
      return NextResponse.json({ success: false, message: 'Vendor not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: rows,
      message: 'Vendor details retrieved successfully'
    })
  } catch (error) {
    console.error('Get Vendor API Error:', error)

    return NextResponse.json(
      {
        success: false,
        error: error.message
      },
      { status: 500 }
    )
  }
}
