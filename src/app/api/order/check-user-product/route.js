import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  try {
    const { user_id, product_id } = await request.json()

    if (!user_id || !product_id) {
      return new Response(
        JSON.stringify({
          status: 400,
          message: 'Missing user_id or product_id.',
          hasPurchased: false
        }),
        { status: 400 }
      )
    }

    const db = await createConnection()

    // Check if user has any completed orders containing this product
    const [rows] = await db.execute(
      `SELECT COUNT(*) as order_count 
       FROM hr_order o 
       INNER JOIN hr_order_item i ON o.oid = i.order_id 
       WHERE o.user_id = ? 
       AND i.product_id = ? 
       AND o.status IN (0,1,2,3,4)`, // 3 = out_for_delivery, 4 = delivered
      [user_id, product_id]
    )

    const hasPurchased = rows[0].order_count > 0

    return new Response(
      JSON.stringify({
        status: 200,
        hasPurchased: hasPurchased,
        orderCount: rows[0].order_count,
        message: hasPurchased ? 'User has purchased this product' : 'User has not purchased this product'
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('Check user-product order error:', error)

    return new Response(
      JSON.stringify({
        status: 500,
        message: 'Internal Server Error',
        error: error.message,
        hasPurchased: false
      }),
      { status: 500 }
    )
  }
}
