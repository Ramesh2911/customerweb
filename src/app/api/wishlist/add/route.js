import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

import { executeQuery } from '@/configs/dbConnect'

// POST: Add product to wishlist
export async function POST(request) {
  try {
    const { user_id, product_id } = await request.json()

    if (!user_id || !product_id) {
      return NextResponse.json({ error: 'Missing user_id or product_id' }, { status: 400 })
    }

    // Check if product is already in wishlist
    const checkSql = 'SELECT id FROM hr_wishlist_product WHERE user_id = ? AND product_id = ?'
    const existing = await executeQuery(checkSql, [user_id, product_id])

    if (existing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Product already in wishlist'
        },
        { status: 409 }
      )
    }

    // Add to wishlist
    const sql = 'INSERT INTO hr_wishlist_product(user_id, product_id, created_time) VALUES (?, ?, NOW())'

    await executeQuery(sql, [user_id, product_id])

    return NextResponse.json({
      success: true,
      message: 'Product added to wishlist successfully'
    })
  } catch (error) {
    console.error('Wishlist Add API Error:', error)

    return NextResponse.json(
      {
        success: false,
        error: error.message
      },
      { status: 500 }
    )
  }
}
