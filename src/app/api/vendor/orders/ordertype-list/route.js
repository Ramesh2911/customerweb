import { NextResponse } from 'next/server'

import { createConnection } from '@configs/dbConnect'

export async function POST(req) {
  try {
    const { vendorId, status } = await req.json()
    const db = await createConnection()

    // Only one status expected, so query once
    // const [rows] = await db.query(
    //   'SELECT o.*, oi.product_name, oi.quantity, oi.unit_price FROM hr_order AS o LEFT JOIN hr_order_item AS oi ON o.oid = oi.order_id WHERE o.vendor_id = ? AND o.status = ?',
    //   [vendorId, status]
    // )
    const [rows] = await db.query('SELECT * FROM `hr_order` WHERE `vendor_id` = ? AND `status` = ?', [vendorId, status])

    // Log for debugging
    console.log('Fetched orders:', rows)

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.error('Error:', error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
