import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { createConnection } from '@/configs/dbConnect'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).send({ message: 'Method not allowed' })
  }

  const { prefix, fname, lname, registerEmail, password, mobile } = req.body

  if (!prefix || !fname || !lname || !registerEmail || !password || !mobile) {
    return res.status(400).json({ message: 'Missing required fields' })
  }

  const connection = await createConnection()

  try {
    // Check if email already exists
    const [existing] = await connection.execute('SELECT * FROM hr_users WHERE email = ?', [registerEmail])

    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' })
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Insert user into DB
    const [result] = await connection.execute(
      'INSERT INTO hr_users (prefix,first_name,last_name, email, password, role_id,mobile) VALUES (?, ?, ?,?, ?,?,?)',
      [prefix, fname, lname, registerEmail, hashedPassword, 3, mobile]
    )

    const insertedId = result.insertId

    // Generate JWT token
    const token = jwt.sign({ userId: insertedId, registerEmail }, process.env.JWT_TOKEN_SECRET, { expiresIn: '1h' })

    return res.status(200).json({
      message: 'Registration successful',
      token
    })
  } catch (err) {
    console.error('Registration error:', err)

    return res.status(500).json({ message: 'Internal server error' })
  } finally {
  }
}
