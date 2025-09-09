import { createConnection } from '@/configs/dbConnect'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  try {
    // Only accept JSON body for cart insert
    const data = await request.json()

    // Only allow columns for hr_cart_order_item table
    const allowedColumns = [
      'user_id',
      'product_id',
      'parent_categor_id',
      'product_name',
      'sku',
      'quantity',
      'unit_price',
      'total_price',
      'tax_amount',
      'total_amount',
      'vendor_id'
    ]

    // Build insertData from request body, only including allowed columns
    const insertData = {}

    for (const col of allowedColumns) {
      if (data[col] !== undefined) {
        insertData[col] = data[col]
      }
    }

    if (Object.keys(insertData).length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'No valid fields to insert.' }), { status: 400 })
    }

    const db = await createConnection()

    // Check if product already exists for this user
    const [existingRows] = await db.execute(
      'SELECT quantity FROM hr_cart_order_item WHERE user_id = ? AND product_id = ?',
      [insertData.user_id, insertData.product_id]
    )

    if (existingRows.length > 0) {
      // Product exists, update quantity by adding 1
      const newQuantity = parseInt(existingRows[0].quantity, 10) + 1

      await db.execute('UPDATE hr_cart_order_item SET quantity = ? WHERE user_id = ? AND product_id = ?', [
        newQuantity,
        insertData.user_id,
        insertData.product_id
      ])

      return new Response(
        JSON.stringify({
          status: 200,
          message: 'Product quantity updated',
          product_id: insertData.product_id,
          quantity: newQuantity
        }),
        { status: 200 }
      )
    } else {
      // Product not in cart, insert new row
      const columns = Object.keys(insertData)
      const values = Object.values(insertData)
      const placeholders = columns.map(() => '?').join(', ')
      const sql = `INSERT INTO hr_cart_order_item (${columns.join(', ')}) VALUES (${placeholders})`

      //console.log('Insert data:', insertData)

      const [result] = await db.execute(sql, values)

      return new Response(
        JSON.stringify({ status: 200, message: 'Product saved successfully', insertId: result.insertId }),
        { status: 200 }
      )
    }
  } catch (error) {
    console.error(error)

    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    })
  }
}
