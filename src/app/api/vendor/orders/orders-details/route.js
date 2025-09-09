import { NextResponse } from 'next/server'

import { createConnection } from '@configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { orderId } = reqBody
    const db = await createConnection()

    const sql = `SELECT * FROM hr_order_item WHERE order_id= ?`

    const [rows] = await db.query(sql, [orderId])

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.log(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
