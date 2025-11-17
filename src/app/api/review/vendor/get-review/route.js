import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const vendor_id = searchParams.get('vendor_id')
  const user_id = searchParams.get('user_id')

  if (!vendor_id) {
    return NextResponse.json(
      {
        success: false,
        message: 'Vendor ID is required'
      },
      { status: 400 }
    )
  }

  let db

  try {
    db = await createConnection()

    if (user_id) {
      // Get specific user's review for this vendor
      const sql = `SELECT user_id, vendor_id, review, created_time FROM hr_vendor_review WHERE vendor_id = ? AND user_id = ?`
      const [rows] = await db.query(sql, [vendor_id, user_id])

      return NextResponse.json({
        success: true,
        data: rows[0] || null,
        message: rows.length > 0 ? 'Review found' : 'No review found for this user'
      })
    } else {
      // Get all reviews for this vendor
      const reviewsSql = `
        SELECT 
          r.rid,
          r.user_id,
          r.review, 
          r.created_time,
          u.first_name as user_name,
          u.last_name as user_lastname,
          CONCAT(LEFT(u.first_name, 1), LEFT(COALESCE(u.last_name, ''), 1)) as user_initials
        FROM hr_vendor_review r
        LEFT JOIN hr_users u ON r.user_id = u.id
        WHERE r.vendor_id = ?
        ORDER BY r.created_time DESC
      `

      const [reviewsRows] = await db.query(reviewsSql, [vendor_id])

      // Get review count
      const countSql = `SELECT COUNT(*) as total_reviews FROM hr_vendor_review WHERE vendor_id = ?`
      const [countRows] = await db.query(countSql, [vendor_id])

      return NextResponse.json({
        success: true,
        data: {
          summary: {
            total_reviews: parseInt(countRows[0].total_reviews || 0),
            vendor_id: vendor_id
          },
          reviews: reviewsRows.map(review => ({
            id: review.rid,
            user_id: review.user_id,
            user_name: review.user_name ? `${review.user_name} ${review.user_lastname || ''}`.trim() : 'Anonymous User',
            user_initials: review.user_initials || 'AU',
            review: review.review,
            created_at: review.created_time,
            likes: 0 // Add likes functionality later if needed
          }))
        }
      })
    }
  } catch (error) {
    console.error('Vendor Review Get API Error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch reviews',
        error: error.message
      },
      { status: 500 }
    )
  }
}

export async function POST(req) {
  const reqBody = await req.json()
  const { vendorId } = reqBody

  if (!vendorId) {
    return NextResponse.json({ success: false, message: 'Vendor ID is required' }, { status: 400 })
  }

  let db

  try {
    db = await createConnection()

    const sql = `SELECT COUNT(*) as total_reviews FROM hr_vendor_review WHERE vendor_id = ?`

    const [rows] = await db.query(sql, [vendorId])

    return NextResponse.json({
      success: true,
      data: {
        total_reviews: parseInt(rows[0].total_reviews || 0),
        vendor_id: vendorId
      }
    })
  } catch (error) {
    console.error('Vendor Review Count API Error:', error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
