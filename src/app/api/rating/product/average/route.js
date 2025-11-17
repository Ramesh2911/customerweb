import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

// GET endpoint for getting simple average rating data for product cards
export async function GET(req) {
  const { searchParams } = new URL(req.url)
  const product_id = searchParams.get('product_id')

  if (!product_id) {
    return NextResponse.json(
      {
        success: false,
        message: 'Product ID is required'
      },
      { status: 400 }
    )
  }

  let db

  try {
    db = await createConnection()

    // Get simple average rating and count for this product
    const sql = `
      SELECT 
        AVG(rating) as avg_rating,
        COUNT(*) as rating_count
      FROM hr_product_rating 
      WHERE product_id = ?
    `

    const [rows] = await db.query(sql, [product_id])

    const avgRating = parseFloat(rows[0]?.avg_rating || 0)
    const ratingCount = parseInt(rows[0]?.rating_count || 0)

    return NextResponse.json({
      success: true,
      data: {
        product_id: product_id,
        average_rating: parseFloat(avgRating.toFixed(1)),
        total_ratings: ratingCount,
        formatted_rating: `${avgRating.toFixed(1)} (${ratingCount})`
      }
    })
  } catch (error) {
    console.error('Product Rating Average API Error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch average rating',
        error: error.message
      },
      { status: 500 }
    )
  }
}

// POST endpoint for getting multiple products' average ratings (batch request)
export async function POST(req) {
  const reqBody = await req.json()
  const { product_ids } = reqBody

  if (!product_ids || !Array.isArray(product_ids) || product_ids.length === 0) {
    return NextResponse.json(
      {
        success: false,
        message: 'Product IDs array is required'
      },
      { status: 400 }
    )
  }

  let db

  try {
    db = await createConnection()

    // Get average ratings for multiple products
    const placeholders = product_ids.map(() => '?').join(',')

    const sql = `
      SELECT 
        product_id,
        AVG(rating) as avg_rating,
        COUNT(*) as rating_count
      FROM hr_product_rating 
      WHERE product_id IN (${placeholders})
      GROUP BY product_id
    `

    const [rows] = await db.query(sql, product_ids)

    // Create a map for easy lookup
    const ratingsMap = {}

    rows.forEach(row => {
      const avgRating = parseFloat(row.avg_rating || 0)
      const ratingCount = parseInt(row.rating_count || 0)

      ratingsMap[row.product_id] = {
        product_id: row.product_id,
        average_rating: parseFloat(avgRating.toFixed(1)),
        total_ratings: ratingCount,
        formatted_rating: `${avgRating.toFixed(1)} (${ratingCount})`
      }
    })

    // Include products with no ratings
    product_ids.forEach(productId => {
      if (!ratingsMap[productId]) {
        ratingsMap[productId] = {
          product_id: productId,
          average_rating: 0,
          total_ratings: 0,
          formatted_rating: '0.0 (0)'
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: ratingsMap
    })
  } catch (error) {
    console.error('Product Rating Batch Average API Error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch average ratings',
        error: error.message
      },
      { status: 500 }
    )
  }
}
