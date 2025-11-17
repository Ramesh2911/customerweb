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
      // Get specific user's rating for this vendor
      const sql = `SELECT user_id, vendor_id, rating, created_time FROM hr_vendor_rating WHERE vendor_id = ? AND user_id = ?`
      const [rows] = await db.query(sql, [vendor_id, user_id])

      return NextResponse.json({
        success: true,
        data: rows[0] || null,
        message: rows.length > 0 ? 'Rating found' : 'No rating found for this user'
      })
    } else {
      // Get vendor's average rating and count from hr_users table
      const vendorSql = `SELECT rating, rating_user FROM hr_users WHERE id = ?`
      const [vendorRows] = await db.query(vendorSql, [vendor_id])

      // Get all individual ratings for this vendor
      const ratingsSql = `
        SELECT 
          r.user_id,
          r.rating, 
          r.created_time,
          u.first_name as user_name,
          CONCAT(LEFT(u.first_name, 1), LEFT(COALESCE(u.last_name, ''), 1)) as user_initials
        FROM hr_vendor_rating r
        LEFT JOIN hr_users u ON r.user_id = u.id
        WHERE r.vendor_id = ?
        ORDER BY r.created_time DESC
      `

      const [ratingsRows] = await db.query(ratingsSql, [vendor_id])

      // Calculate rating distribution
      const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }

      ratingsRows.forEach(rating => {
        if (rating.rating >= 1 && rating.rating <= 5) {
          distribution[rating.rating]++
        }
      })

      const vendorData = vendorRows[0] || { rating: 0, rating_user: 0 }

      return NextResponse.json({
        success: true,
        data: {
          summary: {
            average_rating: parseFloat(vendorData.rating || 0),
            total_ratings: parseInt(vendorData.rating_user || 0),
            vendor_id: vendor_id
          },
          ratings: ratingsRows.map(rating => ({
            id: `${rating.user_id}_${vendor_id}`,
            user_id: rating.user_id,
            user_name: rating.user_name || 'Anonymous User',
            user_initials: rating.user_initials || 'AU',
            rating: rating.rating,
            created_at: rating.created_time,
            likes: 0 // Add likes functionality later if needed
          })),
          distribution
        }
      })
    }
  } catch (error) {
    console.error('Vendor Rating Get API Error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch ratings',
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

    const sql = `SELECT rating, rating_user FROM hr_users WHERE id = ?`

    const [rows] = await db.query(sql, [vendorId])

    return NextResponse.json({ success: true, data: rows[0] || { rating: 0, rating_user: 0 } })
  } catch (error) {
    console.error('Vendor Rating API Error:', error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
