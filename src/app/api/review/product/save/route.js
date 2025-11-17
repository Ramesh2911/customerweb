import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

import { executeTransaction, executeQuery, updateProductStatistics } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { user_id, product_id, review, rating } = reqBody

    // Validate required fields
    if (!user_id || !product_id || !review) {
      return NextResponse.json(
        {
          success: false,
          message: 'User ID, Product ID, and Review are required'
        },
        { status: 400 }
      )
    }

    // Validate rating if provided
    if (rating && (rating < 1 || rating > 5)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Rating must be between 1 and 5'
        },
        { status: 400 }
      )
    }

    // Validate review length
    if (review.length < 1) {
      return NextResponse.json(
        {
          success: false,
          message: 'Review cannot be empty'
        },
        { status: 400 }
      )
    }

    // Check if user has already reviewed this product
    const checkSql = `SELECT rid FROM hr_product_review WHERE user_id = ? AND product_id = ?`
    const existingReview = await executeQuery(checkSql, [user_id, product_id])

    const isUpdate = existingReview.length > 0

    // Prepare transaction queries
    const queries = []

    // Handle review save/update
    if (isUpdate) {
      // Update existing review
      queries.push({
        query: `UPDATE hr_product_review SET review = ?, modified_time = NOW() WHERE user_id = ? AND product_id = ?`,
        params: [review, user_id, product_id]
      })
    } else {
      // Insert new review
      queries.push({
        query: `INSERT INTO hr_product_review (user_id, product_id, review, created_time) VALUES (?, ?, ?, NOW())`,
        params: [user_id, product_id, review]
      })
    }

    // Handle rating if provided
    if (rating) {
      // Check if user has already rated this product
      const checkRatingSql = `SELECT user_id FROM hr_product_rating WHERE user_id = ? AND product_id = ?`
      const existingRating = await executeQuery(checkRatingSql, [user_id, product_id])

      if (existingRating.length > 0) {
        // Update existing rating
        queries.push({
          query: `UPDATE hr_product_rating SET rating = ?, modified_time = NOW() WHERE user_id = ? AND product_id = ?`,
          params: [rating, user_id, product_id]
        })
      } else {
        // Insert new rating
        queries.push({
          query: `INSERT INTO hr_product_rating (user_id, product_id, rating, created_time) VALUES (?, ?, ?, NOW())`,
          params: [user_id, product_id, rating]
        })
      }
    }

    // Execute all queries in a transaction
    await executeTransaction(queries)

    // Update product statistics using the helper function
    const productStats = await updateProductStatistics(product_id)

    return NextResponse.json({
      success: true,
      message: isUpdate ? 'Review updated successfully' : 'Review saved successfully',
      data: {
        user_id,
        product_id,
        review,
        rating: rating || null,
        action: isUpdate ? 'updated' : 'created',
        product_stats: productStats
      }
    })
  } catch (error) {
    console.error('Product Review Save API Error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to save review',
        error: error.message
      },
      { status: 500 }
    )
  }
}
