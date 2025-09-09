import bcrypt from 'bcryptjs'
import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

import { createConnection } from '@/configs/dbConnect'

dotenv.config()

export async function POST(request) {
  const db = await createConnection()
  const connection = await db.getConnection()

  try {
    const data = await request.json()

    console.log('📦 Registration API triggered!')

    const allowedColumns = [
      'prefix',
      'first_name',
      'last_name',
      'password',
      'email',
      'country_code',
      'mobile',
      'role_id'
    ]

    const insertData = {}

    for (const key of allowedColumns) {
      if (data[key]) insertData[key] = data[key]
    }

    // ✅ Step 0: Check if email already exists
    const [existing] = await connection.execute('SELECT id FROM hr_users WHERE email = ?', [insertData.email])

    if (existing.length > 0) {
      return new Response(JSON.stringify({ success: false, message: 'Email already registered.' }), { status: 400 })
    }

    // ✅ Step 1: Hash the password
    if (insertData.password) {
      const salt = await bcrypt.genSalt(10)

      insertData.password = await bcrypt.hash(data.password.trim(), salt)
    }

    insertData.is_verified = false

    // ✅ Step 2: Start transaction
    await connection.beginTransaction()

    // ✅ Step 3: Insert user
    const columns = Object.keys(insertData)
    const values = Object.values(insertData)
    const placeholders = columns.map(() => '?').join(', ')
    const sql = `INSERT INTO hr_users (${columns.join(', ')}) VALUES (${placeholders})`
    const [result] = await connection.execute(sql, values)

    console.log('insert result data api111:', [result])

    const userId = result.insertId
    const userEmail = data.email

    // ✅ Step 4: Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours

    // ✅ Step 5: Insert into OTP table
    await connection.execute('INSERT INTO hr_otp (user_id, otp, otp_expiry) VALUES (?, ?, ?)', [userId, otp, expiry])

    const transporter = nodemailer.createTransport({
      host: process.env.MAILER_HOST,
      port: Number(process.env.MAILER_PORT),
      secure: false, // Office365 requires STARTTLS, not SSL
      auth: {
        user: process.env.MAILER_USER,
        pass: process.env.MAILER_PASSWORD
      },
      tls: {
        ciphers: 'SSLv3',
        rejectUnauthorized: false
      }
    })

    const info = await transporter.sendMail({
      from: `"${process.env.MAILER_SENDER_NAME || 'DeliGo'}" <${process.env.MAILER_USER}>`,
      to: insertData.email,
      subject: 'Your OTP Code for Verification',
      html: `
    <p>Hi ${insertData.first_name},</p>
    <p>Your OTP code is: <strong>${otp}</strong></p>
    <p>This OTP will expire in 24 hours.</p>
  `
    })

    //    const previewUrl = nodemailer.getTestMessageUrl(info)
    console.log('📧 OTP Email sent:', info.messageId)

    // ✅ Step 7: Commit transaction
    await connection.commit()

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Registration successful. OTP sent to email.',
        insertId: userId,
        email: userEmail
      }),
      { status: 200 }
    )
  } catch (error) {
    console.error('❌ Registration error:', error)

    if (connection) {
      try {
        await connection.rollback()
      } catch (rollbackErr) {
        console.error('Rollback failed:', rollbackErr)
      }
    }

    return new Response(JSON.stringify({ success: false, message: 'Registration failed.', error: error.message }), {
      status: 500
    })
  } finally {
    if (connection) await connection.release()
  }
}
