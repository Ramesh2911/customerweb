import { NextResponse } from 'next/server'

import Stripe from 'stripe'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('session_id')

    if (!sessionId) {
      return NextResponse.json({ status: 400, message: 'Missing session_id.' }, { status: 400 })
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (!session) {
      return NextResponse.json({ status: 404, message: 'Session not found.' }, { status: 404 })
    }

    return NextResponse.json({ status: 200, session })
  } catch (error) {
    console.error('Error fetching Stripe session:', error)

    return NextResponse.json(
      { status: 500, message: 'Failed to fetch Stripe session', error: error.message },
      { status: 500 }
    )
  }
}
