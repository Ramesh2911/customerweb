import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function GET() {
  try {
    const db = await createConnection()

    const [rows] = await db.execute(
      `SELECT hc.*,
      COUNT(hp.product_sub_cat) AS product_count
      FROM hr_category hc
      LEFT JOIN hr_product hp ON hc.cid = hp.product_sub_cat
      WHERE hc.parent_id != 0
      AND hc.parent_id IN (
        SELECT cid
        FROM hr_category
        WHERE is_active = 1
        AND parent_id = 0
      ) AND hc.is_active = 1
      GROUP BY hc.cid;`
    )

    //console.log(rows)

    return NextResponse.json(rows)
  } catch (error) {
    console.error('Error fetching categories:', error)

    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 })
  }
}
