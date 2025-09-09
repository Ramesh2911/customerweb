import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { userId } = reqBody

    //console.log(reqBody)
    const db = await createConnection()

    const sql = `
      SELECT 
      hcoi.*,
      hu.shop_open_time,
      hu.shop_close_time,
      hu.is_active,
      hu.latitude,
      hu.longitude,
      hu.shop_logo,
      hu.company_name
      FROM hr_cart_order_item AS hcoi
      JOIN hr_users AS hu 
      ON hcoi.vendor_id = hu.id
      WHERE hcoi.user_id = ? `

    const [rows] = await db.query(sql, [userId])

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.log(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
