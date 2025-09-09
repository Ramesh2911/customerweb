import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic' // ⬅ This disables static caching for this route
export const revalidate = 0
import { createConnection } from '@configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { query } = reqBody
    const db = await createConnection()

    // Use LIKE wildcards for search
    const likeQuery = `%${query}%`

    const sql = `
  SELECT 
    hr_product.*, 
    hr_users.company_name, 
    hr_users.latitude, 
    hr_users.longitude, 
    hr_users.shop_logo, 
    hr_users.shop_open_time, 
    hr_users.shop_close_time
FROM hr_product
LEFT JOIN hr_users ON hr_product.vendor_id = hr_users.id
WHERE hr_product.product_name LIKE ?
  AND hr_product.is_active = 1
  AND hr_users.is_active = 'Y'`

    const [rows] = await db.query(sql, [likeQuery])

    return NextResponse.json({
      success: true,
      results: rows
    })
  } catch (error) {
    console.error('Error while searching products:', error)

    return NextResponse.json({
      success: false,
      message: error.message
    })
  }
}
