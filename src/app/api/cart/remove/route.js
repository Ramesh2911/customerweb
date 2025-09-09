
import { createConnection } from '@/configs/dbConnect'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}


export async function POST(request) {
  try {
    // Accept JSON body for cart remove
    const data = await request.json();
    const cartId = data.cartId;

    if (!cartId) {
      return new Response(JSON.stringify({ status: 400, message: 'cartId is required' }), { status: 400 });
    }

    const db = await createConnection();

    // Use parameterized query to prevent SQL injection
    const sql = `DELETE FROM hr_cart_order_item WHERE coid = ?`;
    const [result] = await db.execute(sql, [cartId]);

    return new Response(
      JSON.stringify({ status: 200, message: 'Product removed successfully', affectedRows: result.affectedRows }),
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    });
  }
}
