'use server'

import { NextResponse } from 'next/server'

import dotenv from 'dotenv'
import nodemailer from 'nodemailer'

import { createConnection } from '@/configs/dbConnect'

dotenv.config()

export async function POST(request) {
  try {
    const { email, isRegistration = false } = await request.json()

    if (!email) {
      return NextResponse.json({ success: false, message: 'Email is required.' }, { status: 400 })
    }

    const db = await createConnection()
    let userId = null
    let firstName = 'User'

    if (isRegistration) {
      // For registration: Check if email already exists (should not)
      const [existingUsers] = await db.execute('SELECT id FROM hr_users WHERE email = ?', [email])

      if (existingUsers.length > 0) {
        return NextResponse.json(
          {
            success: false,
            message: 'Email already registered. Please try logging in instead.'
          },
          { status: 409 }
        )
      }

      // For registration, we'll use user_id = 0 to indicate temp registration
      userId = 0
    } else {
      // For existing users (password reset, etc.): Check if email exists
      const [users] = await db.execute('SELECT id, first_name FROM hr_users WHERE email = ?', [email])

      if (users.length === 0) {
        return NextResponse.json({ success: false, message: 'Email not found.' }, { status: 404 })
      }

      const user = users[0]

      userId = user.id
      firstName = user.first_name || 'User'
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000)

    // For registration OTP, we'll store email info in a special way
    // We'll create a composite key using negative user IDs for registration
    // Use a smaller negative number to avoid integer overflow in MySQL
    const tempUserId = isRegistration ? -Math.floor(Math.random() * 1000000) - 1 : userId

    // Clean up any existing OTP for this email/user
    if (isRegistration) {
      // Delete any old registration OTPs (negative user_ids)
      // Also clean up the overflow case (-2147483648)
      await db.execute('DELETE FROM hr_otp WHERE user_id < 0')
    } else {
      await db.execute('DELETE FROM hr_otp WHERE user_id = ?', [userId])
    }

    // Insert new OTP
    console.log('🔍 Inserting OTP with tempUserId:', tempUserId, 'OTP:', otp)

    await db.execute('INSERT INTO hr_otp (user_id, otp, otp_expiry) VALUES (?, ?, ?)', [tempUserId, otp, expiry])

    console.log('✅ OTP inserted successfully')

    // Store email mapping for registration OTPs in a simple way
    // We'll store the email-to-tempUserId mapping in localStorage on frontend

    // Send via nodemailer
    const transporter = nodemailer.createTransport({
      host: process.env.MAILER_HOST,
      port: parseInt(process.env.MAILER_PORT),
      secure: false,
      auth: {
        user: process.env.MAILER_USER,
        pass: process.env.MAILER_PASSWORD
      }
    })

    const subject = isRegistration ? 'Verify Your Email - Registration OTP' : 'Your Password Reset OTP'

    const message = isRegistration
      ? `Welcome! Please verify your email address to complete registration.`
      : `Use this OTP to reset your password.`

    const info = await transporter.sendMail({
      from: `"Deligo Support" <${process.env.MAILER_USER}>`,
      to: email,
      subject: subject,
      html: `
        <p>Hi ${firstName},</p>
        <p>${message}</p>
        <p>Your OTP code is: <strong>${otp}</strong></p>
        <p>This OTP will expire in 24 hours.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    })

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully.',
      type: isRegistration ? 'registration' : 'password_reset',
      tempUserId: isRegistration ? tempUserId : undefined, // Send back for verification

      // Optionally include preview URL for dev (if available)
      previewUrl: process.env.NODE_ENV !== 'production' ? nodemailer.getTestMessageUrl(info) : null
    })
  } catch (err) {
    console.error('❌ Error sending OTP:', err)

    return NextResponse.json({ success: false, message: 'Server error while sending OTP.' }, { status: 500 })
  }
}
