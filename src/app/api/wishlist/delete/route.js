import { createConnection } from '@/configs/dbConnect'

// DELETE: Remove product from wishlist
export async function DELETE(request) {
  try {
    const { user_id, product_id } = await request.json()

    if (!user_id || !product_id) {
      return NextResponse.json({ error: 'Missing user_id or product_id' }, { status: 400 })
    }

    const sql = 'DELETE FROM hr_wishlist_product WHERE user_id = ? AND product_id = ?'

    await db.query(sql, [user_id, product_id])

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
