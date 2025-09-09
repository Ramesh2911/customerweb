import { NextResponse } from 'next/server'

import { createConnection } from '@configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { vendorId } = reqBody
    const db = await createConnection()
    const sql = 'SELECT * FROM hr_product WHERE vendor_id = ? order by pid DESC'
    const [rows] = await db.query(sql, [vendorId])

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.log(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
