import { NextResponse } from 'next/server';
import { createConnection } from '@/configs/dbConnect';

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { userId } = reqBody

    console.log(reqBody)
    const db = await createConnection()
    const sql = 'SELECT * FROM hr_cart_order_item WHERE user_id=?'
    const [rows] = await db.query(sql, [userId])

    return NextResponse.json({ success: true, data: rows })
  } catch (error) {
    console.log(error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
