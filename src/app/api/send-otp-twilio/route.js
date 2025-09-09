import { NextResponse } from 'next/server'

import twilio from 'twilio'

import { createConnection } from '@/configs/dbConnect'

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

console.log('TWILIO_ACCOUNT_SID:', process.env.TWILIO_ACCOUNT_SID)
console.log('TWILIO_AUTH_TOKEN:', process.env.TWILIO_AUTH_TOKEN ? 'Exists ✅' : 'Missing ❌')
console.log('TWILIO_VERIFY_SID:', process.env.TWILIO_VERIFY_SID)

export async function POST(request) {
  try {
    const { phone, country_id } = await request.json()

    if (!phone || !country_id) {
      return NextResponse.json({ success: false, message: 'Contact number is required.' }, { status: 400 })
    }

    // 🔹 Extract raw number (remove + and country code)
    // const rawNumber = phone.replace(/^\+\d{1,4}/, '') // removes +91 or +1 etc.
    // 🔹 Remove only the known country code
    const rawNumber = phone.replace(`+${country_id}`, '')

    console.log('Full phone:', phone, '=> Raw number for DB11:', rawNumber)

    // ✅ Check DB for existing mobile
    const db = await createConnection()
    const [rows] = await db.execute('SELECT * FROM hr_users WHERE mobile = ?', [rawNumber])

    console.log('Raws mobile data :', [rows])
    console.log('aws mobile data :', rows.length)

    if (rows.length > 0) {
      // 🚨 Already registered
      return NextResponse.json(
        {
          success: false,
          message: 'This number is already registered. Try a new number.'
        },
        { status: 400 }
      )
    } else {
      console.log('phone1:', phone)

      // Send OTP via Twilio
      const verification = await client.verify.v2
        .services(process.env.TWILIO_VERIFY_SID)
        .verifications.create({ to: `${phone}`, channel: 'sms' })

      console.log('verification:', verification)

      return NextResponse.json({ success: true, status: verification.status })
    }
  } catch (error) {
    console.error('Twilio Error:', error)

    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}
