import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

import { executeTransaction, executeQuery, updateVendorStatistics } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { user_id, vendor_id, review, order_id, rating } = reqBody

    // Validate required fields
    if (!user_id || !vendor_id || !review) {
      return NextResponse.json(
        {
          success: false,
          message: 'User ID, Vendor ID, and Review are required'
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

    // Check if user has already reviewed this vendor
    const checkSql = `SELECT rid FROM hr_vendor_review WHERE user_id = ? AND vendor_id = ?`
    const existingReview = await executeQuery(checkSql, [user_id, vendor_id])

    const isUpdate = existingReview.length > 0

    // Prepare transaction queries
    const queries = []

    // Handle review save/update
    if (isUpdate) {
      // Update existing review
      queries.push({
        query: `UPDATE hr_vendor_review SET review = ?, order_id = ?, modified_time = NOW() WHERE user_id = ? AND vendor_id = ?`,
        params: [review, order_id, user_id, vendor_id]
      })
    } else {
      // Insert new review
      queries.push({
        query: `INSERT INTO hr_vendor_review (user_id, vendor_id, review, order_id, created_time) VALUES (?, ?, ?, ?, NOW())`,
        params: [user_id, vendor_id, review, order_id]
      })
    }

    // Handle rating if provided
    if (rating) {
      // Check if user has already rated this vendor
      const checkRatingSql = `SELECT user_id FROM hr_vendor_rating WHERE user_id = ? AND vendor_id = ?`
      const existingRating = await executeQuery(checkRatingSql, [user_id, vendor_id])

      if (existingRating.length > 0) {
        // Update existing rating
        queries.push({
          query: `UPDATE hr_vendor_rating SET rating = ?, modified_time = NOW() WHERE user_id = ? AND vendor_id = ?`,
          params: [rating, user_id, vendor_id]
        })
      } else {
        // Insert new rating
        queries.push({
          query: `INSERT INTO hr_vendor_rating (user_id, vendor_id, rating, created_time) VALUES (?, ?, ?, NOW())`,
          params: [user_id, vendor_id, rating]
        })
      }
    }

    // Execute all queries in a transaction
    await executeTransaction(queries)

    // Update vendor statistics using the helper function
    const vendorStats = await updateVendorStatistics(vendor_id)

    return NextResponse.json({
      success: true,
      message: isUpdate ? 'Review updated successfully' : 'Review saved successfully',
      data: {
        user_id,
        vendor_id,
        review,
        rating: rating || null,
        order_id,
        action: isUpdate ? 'updated' : 'created',
        vendor_stats: vendorStats
      }
    })
  } catch (error) {
    console.error('Vendor Review Save API Error:', error)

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
