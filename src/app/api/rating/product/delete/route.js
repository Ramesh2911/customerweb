import { createConnection } from '@/configs/dbConnect'

export async function DELETE(request) {
  try {
    const { user_id, product_id } = await request.json()

    if (!user_id || !product_id) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Missing user_id or product_id'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    const db = await createConnection()

    // Delete user's rating for this product
    const [result] = await db.execute('DELETE FROM hr_product_rating WHERE user_id = ? AND product_id = ?', [
      user_id,
      product_id
    ])

    if (result.affectedRows > 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Rating deleted successfully'
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    } else {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'No rating found to delete'
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }
  } catch (error) {
    console.error('Error deleting product rating:', error)

    return new Response(
      JSON.stringify({
        success: false,
        message: 'Internal server error',
        error: error.message
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
}
