import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  try {
    const reqBody = await request.json()

    const { userId } = reqBody

    //console.log('Request Body:', reqBody)
    //console.log('userId:', reqBody.userId)

    // Validate userId
    if (!userId) {
      return NextResponse.json({ success: false, message: 'User ID is required' }, { status: 400 })
    }

    const db = await createConnection()
    const sql = 'SELECT * FROM hr_users WHERE id = ?  AND role_id = 4' // Assuming role_id 4 is for vendors

    //console.log('from api userId:', userId)

    const [rows] = await db.query(sql, [userId])

    if (rows.length === 0) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.error(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
