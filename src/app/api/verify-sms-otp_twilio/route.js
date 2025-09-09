import { NextResponse } from 'next/server'

import twilio from 'twilio'

// Setup Twilio client
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

export async function POST(request) {
  try {
    const { phone, otp } = await request.json()

    console.log('Verifying OTP for:', phone, 'OTP:', otp)

    // Validate inputs
    if (!phone || !otp) {
      return NextResponse.json({ success: false, message: 'Phone and OTP are required.' }, { status: 400 })
    }

    // E.164 format check (starts with +, followed by 10–15 digits)
    const e164Regex = /^\+\d{9,15}$/

    if (!e164Regex.test(phone)) {
      return NextResponse.json(
        { success: false, message: 'Invalid phone number format. Use +countrycodeXXXXXXXXXX format.' },
        { status: 400 }
      )
    }

    // Verify OTP with Twilio
    const verificationCheck = await client.verify.v2.services(process.env.TWILIO_VERIFY_SID).verificationChecks.create({
      to: phone,
      code: otp
    })

    console.log('Twilio verification response:', verificationCheck)

    if (verificationCheck.status === 'approved') {
      return NextResponse.json({ success: true, message: 'OTP verified successfully.' })
    } else {
      return NextResponse.json({ success: false, message: 'Invalid or expired OTP.' })
    }
  } catch (error) {
    console.error('Twilio OTP Verify Error:', error)

    return NextResponse.json(
      { success: false, message: error.message || 'Server error during OTP verification.' },
      { status: 500 }
    )
  }
}
