import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function GET(req) {
  try {
    const db = await createConnection()

    const sql = `
      SELECT p.*, u.company_name 
      FROM hr_product p
      JOIN hr_users u ON u.id = p.vendor_id
      WHERE p.is_active = 1 AND p.stock_quantity > 1
    `

    const [rows] = await db.query(sql)

    return NextResponse.json(rows)
  } catch (error) {
    console.log(error)

    return NextResponse.json({ error: error.message })
  }
}
