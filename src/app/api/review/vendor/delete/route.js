import { createConnection } from '@/configs/dbConnect'

export async function DELETE(request) {
  try {
    const { user_id, vendor_id } = await request.json()

    if (!user_id || !vendor_id) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Missing user_id or vendor_id'
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }

    const db = await createConnection()

    // Delete user's review for this vendor
    const [result] = await db.execute('DELETE FROM hr_vendor_reviews WHERE user_id = ? AND vendor_id = ?', [
      user_id,
      vendor_id
    ])

    if (result.affectedRows > 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Review deleted successfully'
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
          message: 'No review found to delete'
        }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      )
    }
  } catch (error) {
    console.error('Error deleting review:', error)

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
