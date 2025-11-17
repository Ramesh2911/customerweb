import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  try {
    const { user_id, vendor_id } = await request.json()

    if (!user_id || !vendor_id) {
      return new Response(
        JSON.stringify({
          status: 400,
          message: 'Missing user_id or vendor_id.',
          hasOrdered: false
        }),
        { status: 400 }
      )
    }

    const db = await createConnection()

    // Check if user has any completed orders from this vendor
    const [rows] = await db.execute(
      `SELECT COUNT(*) as order_count 
       FROM hr_order o 
       INNER JOIN hr_order_item i ON o.oid = i.order_id 
       WHERE o.user_id = ? 
       AND i.vendor_id = ? 
       AND o.status IN (0,1,2,3, 4)`, // 3 = out_for_delivery, 4 = delivered
      [user_id, vendor_id]
    )

    const hasOrdered = rows[0].order_count > 0

    return new Response(
      JSON.stringify({
        status: 200,
        hasOrdered: hasOrdered,
        orderCount: rows[0].order_count,
        message: hasOrdered ? 'User has ordered from this vendor' : 'User has not ordered from this vendor'
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('Check user-vendor order error:', error)

    return new Response(
      JSON.stringify({
        status: 500,
        message: 'Internal Server Error',
        error: error.message,
        hasOrdered: false
      }),
      { status: 500 }
    )
  }
}
