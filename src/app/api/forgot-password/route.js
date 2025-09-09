import crypto from 'crypto'

import { NextResponse } from 'next/server'

import nodemailer from 'nodemailer'

import { createConnection } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    const body = await req.json()
    const { email } = body

    if (!email) {
      return NextResponse.json({ success: false, error: 'Email is required' }, { status: 400 })
    }

    const db = await createConnection()

    // 1️⃣ Check if user exists
    const [rows] = await db.query(`SELECT id, email FROM hr_users WHERE email = ?`, [email])

    if (!rows || rows.length === 0) {
      return NextResponse.json({ success: false, error: 'No account found with this email' }, { status: 404 })
    }

    const userId = rows[0].id

    console.log('Reset userId', userId)

    // 2️⃣ Generate reset token & expiry
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetExpires = new Date(Date.now() + 3600 * 1000) // 1 hour from now

    // 3️⃣ Clean old tokens for this user (optional)
    await db.query(`DELETE FROM hr_otp WHERE user_id = ?`, [userId])

    // 4️⃣ Insert token into hr_otp
    await db.query(`INSERT INTO hr_otp (user_id, otp, create_time, otp_expiry) VALUES (?, ?, NOW(), ?)`, [
      userId,
      resetToken,
      resetExpires
    ])

    // 5️⃣ Create reset link (frontend page e.g. /reset-password?token=...)
    const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`

    // 6️⃣ Setup transporter (Office365 SMTP)
    const transporter = nodemailer.createTransport({
      host: process.env.MAILER_HOST, // smtp.office365.com
      port: Number(process.env.MAILER_PORT), // 587
      secure: false, // use STARTTLS
      auth: {
        user: process.env.MAILER_USER, // info@deligoeu.com
        pass: process.env.MAILER_PASSWORD
      },
      tls: {
        rejectUnauthorized: false // useful for dev/test
      }
    })

    console.log('send reset email:', email)

    // 7️⃣ Send reset email
    await transporter.sendMail({
      from: `"${process.env.MAILER_SENDER_NAME}" <${process.env.MAILER_USER}>`,
      to: email,
      subject: 'Password Reset Request',
      html: `
        <p>Hello,</p>
        <p>You requested to reset your password. Click the link below:</p>
        <a href="${resetLink}" target="_blank">Reset Password</a>
        <p>This link is valid for 1 hour. If you didn’t request this, ignore this email.</p>
      `
    })

    return NextResponse.json({
      success: true,
      message: 'Password reset link sent to your email'
    })
  } catch (err) {
    console.error('❌ Forgot password error:', err)

    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
