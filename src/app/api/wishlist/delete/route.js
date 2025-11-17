import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const revalidate = 0

import { executeQuery } from '@/configs/dbConnect'

// DELETE: Remove product from wishlist
export async function DELETE(request) {
  try {
    const { user_id, product_id } = await request.json()

    if (!user_id || !product_id) {
      return NextResponse.json({ error: 'Missing user_id or product_id' }, { status: 400 })
    }

    // Check if product exists in wishlist
    const checkSql = 'SELECT id FROM hr_wishlist_product WHERE user_id = ? AND product_id = ?'
    const existing = await executeQuery(checkSql, [user_id, product_id])

    if (existing.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Product not found in wishlist'
        },
        { status: 404 }
      )
    }

    // Remove from wishlist
    const sql = 'DELETE FROM hr_wishlist_product WHERE user_id = ? AND product_id = ?'

    await executeQuery(sql, [user_id, product_id])

    return NextResponse.json({
      success: true,
      message: 'Product removed from wishlist successfully'
    })
  } catch (error) {
    console.error('Wishlist Delete API Error:', error)

    return NextResponse.json(
      {
        success: false,
        error: error.message
      },
      { status: 500 }
    )
  }
}
