import { createConnection } from '@/configs/dbConnect'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  try {
    // Accept JSON body for cart update
    const data = await request.json();
    const { cartId, quantity, subTotal, totalAmount } = data;

    if (!cartId || typeof quantity !== 'number') {
      return new Response(JSON.stringify({ status: 400, message: 'cartId and quantity are required' }), { status: 400 });
    }

    const db = await createConnection();

    // Correct SQL for updating quantity and total_price
    const sql = `UPDATE hr_cart_order_item SET quantity = ?, total_price = ?, total_amount=? WHERE coid = ?`;
    const [result] = await db.execute(sql, [quantity, subTotal, totalAmount, cartId]);

    console.log(result);
    return new Response(
      JSON.stringify({ status: 200, message: 'Quantity updated successfully', affectedRows: result.affectedRows }),
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    });
  }
}