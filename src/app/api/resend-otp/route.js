import { createConnection } from '@/configs/dbConnect'
import nodemailer from 'nodemailer'

export async function POST(request) {
  try {
    const db = await createConnection()
    const { user_id } = await request.json()

    // Get user by ID
    const [users] = await db.execute('SELECT * FROM hr_users WHERE id = ?', [user_id])
    if (users.length === 0) {
      return new Response(JSON.stringify({ success: false, message: 'User not found' }), { status: 404 })
    }

    const user = users[0]

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expiry = new Date(Date.now() + 5 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')

    // Delete previous OTP (optional)
    await db.execute('DELETE FROM hr_otp WHERE id = ?', [user_id])

    // Insert new OTP
    await db.execute(
      'INSERT INTO hr_otp (id, otp, otp_expiry) VALUES (?, ?, ?)',
      [user_id, otp, expiry]
    )

    // Send OTP via Ethereal for testing
    const testAccount = await nodemailer.createTestAccount()
    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    })

    const info = await transporter.sendMail({
      from: 'DeliGo <no-reply@deligo.com>',
      to: user.email,
      subject: 'Your OTP Code (Resent)',
      html: `
        <p>Hi ${user.first_name},</p>
        <p>Your new OTP is: <strong>${otp}</strong></p>
        <p>This OTP will expire in 5 minutes.</p>
      `
    })

    console.log('📧 Resent OTP:', nodemailer.getTestMessageUrl(info))

    return new Response(JSON.stringify({ success: true, message: 'OTP resent successfully' }), { status: 200 })
  } catch (err) {
    console.error(err)
    return new Response(JSON.stringify({ success: false, message: 'Failed to resend OTP', error: err.message }), {
      status: 500
    })
  }
}
