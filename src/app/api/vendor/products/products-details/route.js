import { NextResponse } from 'next/server'

import { createConnection } from '@configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { productId } = reqBody
    const db = await createConnection()

    console.log('Fetching product details for productId:', productId)

    const sql = `SELECT * FROM hr_product WHERE pid= ?`

    const [rows] = await db.query(sql, [productId])

    // console.log('Product details fetched:', rows)

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.log(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
