import { createConnection } from '@/configs/dbConnect'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  let db

  try {
    // Accept JSON body for address fetch
    const data = await request.json()

    db = await createConnection()

    // Use parameterized query to prevent SQL injection
    const sql = `SELECT * FROM hr_address_type`
    const [result] = await db.execute(sql)

    return new Response(JSON.stringify({ status: 200, message: 'Address fetched successfully', data: result }), {
      status: 200
    })
  } catch (error) {
    console.error(error)

    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    })
  }
}
