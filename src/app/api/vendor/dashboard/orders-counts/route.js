import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

// POST: expects { vendorId }
export async function POST(request) {
  try {
    const reqBody = await request.json()
    const { vendorId } = reqBody

    if (!vendorId) {
      return NextResponse.json({ success: false, message: 'vendorId is required' }, { status: 400 })
    }

    const db = await createConnection()

    // Count total, pending, and completed orders for this vendor
    // Assuming hr_order.user_id is the vendor's user id
    // status: 'pending', 'completed' (adjust if your status values differ)

    console.log('Fetching order stats for vendorId:', vendorId)

    const [rows] = await db.query(
      `SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status IN ('0', '1') THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = '2' THEN 1 ELSE 0 END) AS processing,
        SUM(CASE WHEN status = '4' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN status = '5' THEN 1 ELSE 0 END) AS cancelled,
        SUM(CASE WHEN status = '6' THEN 1 ELSE 0 END) AS rejected

      FROM hr_order WHERE vendor_id = ?`,
      [vendorId]
    )

    console.log(rows)

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.error(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
