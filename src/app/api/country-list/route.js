import { NextResponse } from 'next/server'

import { createConnection } from '@configs/dbConnect'

export async function GET(req) {
  //  console.log("ok boss");

  try {
    const db = await createConnection()
    const sql = 'SELECT * FROM hr_countries WHERE is_active=1 ORDER BY hr_countries.name ASC'
    const [rows] = await db.query(sql)

    return NextResponse.json({ data: rows }) // ✅ Wrap in `data`
  } catch (error) {
    console.log(error)

    return NextResponse.json({ error: error.message })
  }
}
