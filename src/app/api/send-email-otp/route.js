'use server'

import nodemailer from 'nodemailer'
import { NextResponse } from 'next/server'
import { createConnection } from '@/configs/dbConnect'
import dotenv from 'dotenv'
dotenv.config()

export async function POST(request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ success: false, message: 'Email is required.' }, { status: 400 })
    }

    // Step 1: Check if email exists
    const db = await createConnection()
    const [users] = await db.execute('SELECT id, first_name FROM hr_users WHERE email = ?', [email])

    if (users.length === 0) {
      return NextResponse.json({ success: false, message: 'Email not found.' }, { status: 404 })
    }

    const user = users[0]
    const userId = user.id

    // Step 2: Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000)

    // Step 3: Insert into `hr_otp`
    await db.execute(
      'INSERT INTO hr_otp (user_id, otp, otp_expiry) VALUES (?, ?, ?)',
      [userId, otp, expiry]
    )

    // Step 4: Send via nodemailer
    const transporter = nodemailer.createTransport({
      host: process.env.MAILER_HOST,
      port: parseInt(process.env.MAILER_PORT),
      secure: false,
      auth: {
        user: process.env.MAILER_USER,
        pass: process.env.MAILER_PASSWORD,
      },
    })

    const info = await transporter.sendMail({
      from: `"Deligo Support" <${process.env.MAILER_USER}>`,
      to: email,
      subject: 'Your OTP Code',
      html: `
        <p>Hi ${user.first_name || 'User'},</p>
        <p>Your OTP code is: <strong>${otp}</strong></p>
        <p>This OTP will expire in 24 hours.</p>
      `,
    })

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully.',
      // Optionally include preview URL for dev (if available)
      previewUrl: process.env.NODE_ENV !== 'production' ? nodemailer.getTestMessageUrl(info) : null
    })

  } catch (err) {
    console.error('❌ Error sending OTP:', err)
    return NextResponse.json({ success: false, message: 'Server error while sending OTP.' }, { status: 500 })
  }
}
