import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  try {
    const db = await createConnection()
    const { user_id, email, otp, isRegistration = false, tempUserId } = await request.json()

    console.log('🔐 OTP verification request:', { user_id, email, otp, isRegistration, tempUserId })

    let otpData = null

    if (isRegistration && tempUserId) {
      // For registration: Find OTP by tempUserId (negative number)
      console.log('🔍 Searching for registration OTP with tempUserId:', tempUserId)

      const [rows] = await db.execute(
        `SELECT user_id, otp, otp_expiry 
         FROM hr_otp 
         WHERE user_id = ?
         ORDER BY id DESC 
         LIMIT 1`,
        [tempUserId]
      )

      console.log('🔍 Found rows:', rows.length, rows)

      if (rows.length === 0) {
        // Debug: Let's see what's actually in the table
        const [allRows] = await db.execute('SELECT * FROM hr_otp WHERE user_id < 0 ORDER BY id DESC LIMIT 5')

        console.log('🔍 All negative user_id OTPs in table:', allRows)

        return new Response(
          JSON.stringify({
            success: false,
            message: 'No registration OTP found. Please request a new one.'
          }),
          { status: 404 }
        )
      }

      otpData = rows[0]
      console.log('📦 Registration OTP data:', otpData)
    } else if (user_id) {
      // For existing users: Find OTP by user_id
      const [rows] = await db.execute(
        `SELECT 
          o.user_id, 
          o.otp, 
          o.otp_expiry, 
          u.email
         FROM hr_otp o
         JOIN hr_users u ON o.user_id = u.id
         WHERE o.user_id = ?
         ORDER BY o.id DESC
         LIMIT 1`,
        [user_id]
      )

      if (rows.length === 0) {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'No OTP found for user'
          }),
          { status: 404 }
        )
      }

      otpData = rows[0]
      console.log('📦 User OTP data:', otpData)
    } else {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Either user_id or tempUserId (with isRegistration=true) is required'
        }),
        { status: 400 }
      )
    }

    const { otp: dbOtp, otp_expiry, email: otpEmail } = otpData

    console.log('🔐 Submitted OTP:', otp)
    console.log('📦 Stored DB OTP:', dbOtp)
    console.log('📦 OTP Email:', otpEmail)

    // Verify OTP matches
    if (String(otp).trim() !== String(dbOtp).trim()) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Incorrect OTP'
        }),
        { status: 400 }
      )
    }

    // Check if OTP has expired
    if (new Date(otp_expiry) < new Date()) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'OTP has expired'
        }),
        { status: 400 }
      )
    }

    // Handle post-verification actions
    if (isRegistration) {
      // For registration: Just delete the temp OTP record
      await db.execute('DELETE FROM hr_otp WHERE user_id = ?', [tempUserId])

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Email verified successfully for registration',
          email: email,
          type: 'registration'
        }),
        { status: 200 }
      )
    } else {
      // For existing users: Update verification status and delete OTP
      await db.execute('UPDATE hr_users SET is_verified = 1 WHERE id = ?', [user_id])
      await db.execute('DELETE FROM hr_otp WHERE user_id = ?', [user_id])

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Email verified successfully',
          email: otpEmail,
          type: 'password_reset'
        }),
        { status: 200 }
      )
    }
  } catch (err) {
    console.error('🔴 OTP verification error:', err)

    return new Response(
      JSON.stringify({
        success: false,
        message: 'Server error',
        error: err.message
      }),
      { status: 500 }
    )
  }
}
