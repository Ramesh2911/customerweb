
import { createConnection } from '@/configs/dbConnect'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}


export async function POST(request) {
  try {
    // Accept JSON body for cart insert (expects { orderDetails: [...] })
    const data = await request.json();
    const orderDetails = data.orderDetails;

    if (!Array.isArray(orderDetails) || orderDetails.length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'No order details provided.' }), { status: 400 });
    }

    // Map frontend fields to DB columns
    const fieldMap = {
      //userId: 'user_id',
      productId: 'product_id',
      product_name: 'product_name',
      sku: 'sku',
      quantity: 'quantity',
      price: 'unit_price',
      subtotal: 'total_amount',
      tax_amount: 'tax_amount',
      total_amount: 'total_price',
      vendor_id: 'vendor_id',
    };

    const db = await createConnection();
    let insertIds = [];
    for (const item of orderDetails) {
      const insertData = {};
      for (const [frontendKey, dbCol] of Object.entries(fieldMap)) {
        if (item[frontendKey] !== undefined) {
          insertData[dbCol] = item[frontendKey];
        }
      }
      // If frontend sends DB-named fields, include them as well (for compatibility)
      const allowedColumns = Object.values(fieldMap);
      for (const col of allowedColumns) {
        if (item[col] !== undefined) {
          insertData[col] = item[col];
        }
      }
      if (Object.keys(insertData).length === 0) {
        continue; // skip empty
      }
      const columns = Object.keys(insertData);
      const values = Object.values(insertData);

      console.log(columns)
      console.log(values)

      const placeholders = columns.map(() => '?').join(', ');
      const sql = `INSERT INTO hr_order_item (${columns.join(', ')}) VALUES (${placeholders})`;
      const [result] = await db.execute(sql, values);
      insertIds.push(result.insertId);
    }

    return new Response(
      JSON.stringify({ status: 200, message: 'Products saved successfully', insertIds }),
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    });
  }
}
