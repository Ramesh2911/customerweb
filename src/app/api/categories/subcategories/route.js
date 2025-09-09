import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(req) {
  const reqBody = await req.json()
  const { categoryId } = reqBody

  if (!categoryId) {
    return NextResponse.json({ success: false, message: 'Category ID is required' }, { status: 400 })
  }

  let db

  try {
    db = await createConnection()

    const sql = `SELECT hc.*,
      COUNT(hp.product_sub_cat) AS product_count
      FROM hr_category hc
      LEFT JOIN hr_product hp ON hc.cid = hp.product_sub_cat
      WHERE hc.parent_id != 0
      AND hc.parent_id IN (
        SELECT cid
        FROM hr_category
        WHERE hc.is_active = 1
        AND hc.parent_id = ?
      )
      GROUP BY hc.cid`

    const [rows] = await db.query(sql, [categoryId])

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.error('Subcategories API Error:', error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }

  // Note: Don't close the pool here as it's shared across requests
}
