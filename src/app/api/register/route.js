import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

import { createConnection } from '@/configs/dbConnect'

dotenv.config()

export async function POST(request) {
  const db = await createConnection()
  const connection = await db.getConnection()

  try {
    const data = await request.json()

    console.log('📦 Registration API triggered!')

    // Allowed columns for insert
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

    // Add required fields with default values
    insertData.latitude = data.latitude || 0
    insertData.longitude = data.longitude || 0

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

    console.log('✅ Insert result:', result)

    const userId = result.insertId
    const userEmail = data.email

    // ✅ Commit transaction
    await connection.commit()

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Registration successful.',
        insertId: userId,
        email: userEmail
      }),
      { status: 200 }
    )
  } catch (error) {
    // Rollback if transaction failed
    try {
      await connection.rollback()
    } catch (rollbackErr) {
      console.error('⚠️ Rollback failed:', rollbackErr)
    }

    console.error('❌ Registration error:', error)

    return new Response(
      JSON.stringify({
        success: false,
        message: 'Registration failed.',
        error: error.message
      }),
      { status: 500 }
    )
  } finally {
    if (connection) {
      await connection.release()
    }
  }
}
