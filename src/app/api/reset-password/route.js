import { NextResponse } from 'next/server'

import bcrypt from 'bcryptjs'

import { createConnection } from '@/configs/dbConnect'

export async function POST(req) {
  try {
    const body = await req.json()
    const { token, password } = body

    if (!token || !password) {
      return NextResponse.json({ success: false, error: 'Token and password are required' }, { status: 400 })
    }

    const db = await createConnection()

    // 1️⃣ Find token in hr_otp table
    const [rows] = await db.query(`SELECT user_id, otp_expiry FROM hr_otp WHERE otp = ? ORDER BY id DESC LIMIT 1`, [
      token
    ])

    if (!rows || rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid or expired token' }, { status: 400 })
    }

    const { user_id, otp_expiry } = rows[0]

    // 2️⃣ Check expiry
    if (new Date(otp_expiry) < new Date()) {
      return NextResponse.json({ success: false, error: 'Reset token expired' }, { status: 400 })
    }

    // 3️⃣ Hash the new password
    const hashedPassword = await bcrypt.hash(password, 10)

    // 4️⃣ Update password in hr_users
    await db.query(`UPDATE hr_users SET password = ? WHERE id = ?`, [hashedPassword, user_id])

    // 5️⃣ (Optional) Invalidate token after use
    await db.query(`DELETE FROM hr_otp WHERE otp = ?`, [token])

    return NextResponse.json({ success: true, message: 'Password reset successful' })
  } catch (err) {
    console.error('❌ Reset password error:', err)

    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
