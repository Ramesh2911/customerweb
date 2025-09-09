import { createConnection } from '@/configs/dbConnect'
import { NextResponse } from 'next/server'

export async function POST(req) {
  try {
    const { user_id } = await req.json()

    const db = await createConnection()
    const [rows] = await db.execute('SELECT email FROM hr_users WHERE id = ?', [user_id])
console.log('Get user email api:', user_id)
console.log('Get user email api1:', rows[0].email )

    if (rows.length > 0) {
      return NextResponse.json({ success: true, email: rows[0].email })
    } else {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 })
    }
  } catch (error) {
    console.error('❌ Error fetching user email:', error)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}
