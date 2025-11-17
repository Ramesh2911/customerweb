import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

import { executeTransaction, executeQuery, updateVendorStatistics } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    const reqBody = await req.json()
    const { user_id, vendor_id, rating } = reqBody

    // Validate required fields
    if (!user_id || !vendor_id || !rating) {
      return NextResponse.json(
        {
          success: false,
          message: 'User ID, Vendor ID, and Rating are required'
        },
        { status: 400 }
      )
    }

    // Validate rating value (typically 1-5)
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        {
          success: false,
          message: 'Rating must be between 1 and 5'
        },
        { status: 400 }
      )
    }

    // Check if user has already rated this vendor
    const checkSql = `SELECT user_id FROM hr_vendor_rating WHERE user_id = ? AND vendor_id = ?`
    const existingRating = await executeQuery(checkSql, [user_id, vendor_id])

    const isUpdate = existingRating.length > 0

    // Prepare transaction queries
    const queries = []

    if (isUpdate) {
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

    // Execute the rating transaction
    await executeTransaction(queries)

    // Update vendor statistics using the helper function
    const vendorStats = await updateVendorStatistics(vendor_id)

    return NextResponse.json({
      success: true,
      message: isUpdate ? 'Rating updated successfully' : 'Rating saved successfully',
      data: {
        user_id,
        vendor_id,
        rating,
        action: isUpdate ? 'updated' : 'created',
        vendor_stats: vendorStats
      }
    })
  } catch (error) {
    console.error('Vendor Rating Save API Error:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to save rating',
        error: error.message
      },
      { status: 500 }
    )
  }
}
