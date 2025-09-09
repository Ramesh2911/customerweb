import { createConnection } from '@/configs/dbConnect'

// POST: Add product to wishlist
export async function POST(request) {
  try {
    const { user_id, product_id } = await request.json()

    if (!user_id || !product_id) {
      return NextResponse.json({ error: 'Missing user_id or product_id' }, { status: 400 })
    }

    const sql = 'INSERT INTO hr_wishlist_product(user_id, product_id) VALUES (?, ?)'

    await db.query(sql, [user_id, product_id])

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
