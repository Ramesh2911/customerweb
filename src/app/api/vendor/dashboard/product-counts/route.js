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

    const [rows] = await db.query(
      `SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN is_active = '0' THEN 1 ELSE 0 END) AS inactive,
        SUM(CASE WHEN is_active = '1' THEN 1 ELSE 0 END) AS active
      FROM hr_product
       WHERE vendor_id = ?`,
      [vendorId]
    )

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.error(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
