import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  let db

  try {
    const reqBody = await request.json()

    const { businessCategoryId } = reqBody

    //console.log('Request Body:', reqBody)
    //console.log('businessCategoryId:', reqBody.businessCategoryId)

    // Validate businessCategoryId
    if (!businessCategoryId) {
      return NextResponse.json({ success: false, message: 'Business Category ID is required' }, { status: 400 })
    }

    db = await createConnection()
    const sql = 'SELECT * FROM hr_users WHERE business_type_id = ? AND role_id = 4' // Assuming role_id 4 is for vendors

    //console.log('from api businessCategoryId:', businessCategoryId)

    const [rows] = await db.query(sql, [businessCategoryId])

    if (rows.length === 0) {
      return NextResponse.json({ success: false, message: 'No vendors found for this category' }, { status: 404 })
    }

    //console.log('Vendor List:', rows)

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.error('Vendor List API Error:', error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }

  // Note: Don't close the pool here as it's shared across requests
}
