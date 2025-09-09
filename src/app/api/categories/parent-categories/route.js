import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function GET() {
  try {
    const db = await createConnection()

    const [rows] = await db.execute(`SELECT * FROM hr_category WHERE parent_id=0 AND is_active=1;`)

    //console.log(rows)

    return NextResponse.json(rows)
  } catch (error) {
    console.error('Error fetching categories:', error)

    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
