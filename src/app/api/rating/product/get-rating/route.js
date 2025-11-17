import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

import { executeQuery } from '@/configs/dbConnect'

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)
    const product_id = searchParams.get('product_id')
    const user_id = searchParams.get('user_id')

    if (!product_id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Product ID is required'
        },
        { status: 400 }
      )
    }

    if (user_id) {
      // Get specific user's rating for this product
      const sql = `SELECT user_id, product_id, rating, created_time FROM hr_product_rating WHERE product_id = ? AND user_id = ?`
      const rows = await executeQuery(sql, [product_id, user_id])

      return NextResponse.json({
        success: true,
        data: rows[0] || null,
        message: rows.length > 0 ? 'Rating found' : 'No rating found for this user'
      })
    } else {
      // Get all individual ratings for this product
      const ratingsSql = `
        SELECT 
          r.user_id,
          r.rating, 
          r.created_time,
          u.first_name as user_name,
          CONCAT(LEFT(u.first_name, 1), LEFT(COALESCE(u.last_name, ''), 1)) as user_initials
        FROM hr_product_rating r
        LEFT JOIN hr_users u ON r.user_id = u.id
        WHERE r.product_id = ?
        ORDER BY r.created_time DESC
      `

      const ratingsRows = await executeQuery(ratingsSql, [product_id])

      // Calculate rating statistics
      let totalRating = 0
      let ratingCount = ratingsRows.length
      const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }

      ratingsRows.forEach(rating => {
        totalRating += rating.rating

        if (rating.rating >= 1 && rating.rating <= 5) {
          distribution[rating.rating]++
        }
      })

      const averageRating = ratingCount > 0 ? totalRating / ratingCount : 0

      return NextResponse.json({
        success: true,
        data: {
          summary: {
            average_rating: parseFloat(averageRating.toFixed(2)),
            total_ratings: ratingCount,
            product_id: product_id
          },
          ratings: ratingsRows.map(rating => ({
            id: `${rating.user_id}_${product_id}`,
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
    console.error('Product Rating Get API Error:', error)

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
  try {
    const reqBody = await req.json()
    const { productId } = reqBody

    if (!productId) {
      return NextResponse.json({ success: false, message: 'Product ID is required' }, { status: 400 })
    }

    // Calculate average rating and count for this product
    const sql = `
      SELECT 
        AVG(rating) as avg_rating,
        COUNT(*) as rating_count
      FROM hr_product_rating 
      WHERE product_id = ?
    `

    const rows = await executeQuery(sql, [productId])

    const avgRating = parseFloat(rows[0]?.avg_rating || 0)
    const ratingCount = parseInt(rows[0]?.rating_count || 0)

    return NextResponse.json({
      success: true,
      data: {
        rating: avgRating.toFixed(2),
        rating_user: ratingCount
      }
    })
  } catch (error) {
    console.error('Product Rating API Error:', error)

    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
