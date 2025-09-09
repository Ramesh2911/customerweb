import { NextResponse } from 'next/server'

import { createConnection } from '@configs/dbConnect'

export async function POST(req) {
  try {
    const { vendorId } = await req.json()
    const db = await createConnection()

    // Fetch all in one query (or one per status if you prefer)
    const statuses = [1, 2, 3, 4, 5]
    const data = {}

    for (const status of statuses) {
      const [rows] = await db.query('SELECT * FROM hr_order WHERE vendor_id = ? AND status = ?', [vendorId, status])

      data[status] = rows
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Error:', error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
