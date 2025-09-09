import { createConnection } from '@/configs/dbConnect'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  try {
    const { user_id } = await request.json()

    if (!user_id) {
      return new Response(JSON.stringify({ status: 400, message: 'Missing user_id.' }), { status: 400 })
    }

    const db = await createConnection()

    // Join hr_order and hr_order_item for the user
    const [rows] = await db.execute(
      `SELECT o.*, i.product_id, i.product_name, i.sku, i.quantity, i.unit_price, i.total_price, i.vendor_id, v.company_name,v.latitude, v.longitude,v.is_online,v.shop_open_time,v.shop_close_time,v.rating,v.shop_logo FROM hr_order o LEFT JOIN hr_order_item i ON o.oid = i.order_id LEFT JOIN hr_users v ON i.vendor_id= v.id WHERE o.user_id = ? ORDER BY o.paid_at DESC, o.oid DESC`,
      [user_id]
    )

    // Debug: print all rows
    //console.log('Rows:', rows)

    // Group by order_id
    const orderMap = new Map()

    for (const row of rows) {
      if (!row.oid) continue

      if (!orderMap.has(row.oid)) {
        orderMap.set(row.oid, {
          ...row,
          items: []
        })
      }

      //console.log('Row:', row)

      // Add item if product_id exists
      if (row.product_id) {
        orderMap.get(row.oid).items.push({
          product_id: row.product_id,
          product_name: row.product_name,
          sku: row.sku,
          quantity: row.quantity,
          unit_price: row.unit_price,
          total_price: row.total_price,
          vendor_id: row.vendor_id
        })
      }
    }

    const orders = Array.from(orderMap.values())

    return new Response(JSON.stringify({ status: 200, orders }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Order fetch error:', error)

    return new Response(
      JSON.stringify({
        status: 500,
        message: 'Internal Server Error',
        error: error.message
      }),
      {
        status: 500
      }
    )
  }
}
