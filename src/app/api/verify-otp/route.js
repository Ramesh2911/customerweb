import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  try {
    const db = await createConnection()
    const { user_id, otp } = await request.json()

    // Use user_id instead of id
 const now = new Date()

const [rows] = await db.execute(
    `SELECT 
      o.id, 
      o.otp, 
      o.otp_expiry, 
      u.email
   FROM hr_otp o
   JOIN hr_users u ON o.user_id = u.id
   WHERE o.user_id = ?
   ORDER BY o.id DESC
   LIMIT 1`,
  [user_id]
/*   'SELECT id, otp, otp_expiry FROM hr_otp WHERE user_id = ? ORDER BY id DESC',
  [user_id] */
)

console.log('📦 OTP rows for user:', rows)

    if (rows.length === 0) {
      return new Response(JSON.stringify({ success: false, message: 'No OTP found for user' }), { status: 404 })
    }

    const { otp: dbOtp, otp_expiry,email} = rows[0]

    console.log('🔐 Submitted OTP:', otp)
    console.log('📦 Stored DB OTP:', dbOtp)
    console.log('📦 Email OTP:', email)

    if (String(otp).trim() !== String(dbOtp).trim()) {
      return new Response(JSON.stringify({ success: false, message: 'Incorrect OTP' }), { status: 400 })
    }

    if (new Date(otp_expiry) < new Date()) {
      return new Response(JSON.stringify({ success: false, message: 'OTP has expired' }), { status: 400 })
    }

    await db.execute(
  'UPDATE hr_users SET is_verified = 1 WHERE id = ?',
  [user_id]
)
    await db.execute('DELETE FROM hr_otp WHERE user_id = ?', [user_id])

    return new Response(JSON.stringify({ success: true, message: 'Email verified successfully',email }), { status: 200 })
  } catch (err) {
    console.error('🔴 OTP verification error:', err)
    return new Response(
      JSON.stringify({ success: false, message: 'Server error', error: err.message }),
      { status: 500 }
    )
  }
}
