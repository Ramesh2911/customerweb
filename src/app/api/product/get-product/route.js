import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { vendorId } = reqBody
    const db = await createConnection()

    //console.log('Fetching products for vendor ID:', vendorId)

    const sql =
      'SELECT hr_product.*, hr_category.category_name FROM hr_product LEFT JOIN hr_category ON hr_product.product_sub_cat = hr_category.cid WHERE hr_product.vendor_id =? AND hr_product.is_active = 1 ORDER BY hr_product.product_name ASC'

    if (!vendorId) {
      return NextResponse.json({ error: 'Vendor ID is required' }, { status: 400 })
    }

    const [rows] = await db.query(sql, [vendorId])

    //console.log(rows)

    return NextResponse.json({ success: true, rows })
  } catch (error) {
    console.log(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
