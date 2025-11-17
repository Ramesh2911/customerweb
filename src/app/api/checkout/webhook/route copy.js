import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import Stripe from 'stripe'

import { createConnection } from '@/configs/dbConnect'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET

export async function POST(request) {
  try {
    //const body = await request.text()
    const body = await getRawBody(request)
    const headersList = headers()
    const sig = headersList.get('stripe-signature')

    let event

    try {
      event = stripe.webhooks.constructEvent(body, sig, endpointSecret)
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message)

      return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
    }

    console.log('Received Stripe webhook event:', event.type)

    const db = await createConnection()

    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object

        // Extract order ID from metadata
        const orderId = session.metadata.orderId
        const userID = session.metadata.userID

        // Get Stripe payment details
        const stripePaymentId = session.payment_intent || null
        const stripeCustomerId = session.customer || null
        const stripePaymentMethod = session.payment_method_types ? session.payment_method_types[0] : null

        console.log('Processing completed checkout session:', session.id)
        console.log('Order ID from metadata:', orderId)
        console.log('Stripe payment details:', {
          stripePaymentId,
          stripeCustomerId,
          stripePaymentMethod
        })

        // Update the existing order to completed status
        await updateOrderToCompleted(db, orderId, stripePaymentId, stripeCustomerId, stripePaymentMethod)
        break

      case 'payment_intent.payment_failed':
        const paymentIntent = event.data.object

        console.log('Payment failed:', paymentIntent.id)

        // Handle failed payment
        await handleFailedPayment(db, paymentIntent)
        break

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook processing error:', error)

    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

async function updateOrderToCompleted(db, orderId, stripeSessionId) {
  try {
    // Update order status to completed and add Stripe payment details
    const updateQuery = `
      UPDATE hr_order
      SET payment_status = 'completed',
          stripe_payment_id = ?,
          stripe_customer_id = ?,
          stripe_payment_method = ?,
          paid_at = ?
      WHERE oid = ?
    `

    await db.execute(updateQuery, [
      arguments[2], // stripePaymentId
      arguments[3], // stripeCustomerId
      arguments[4], // stripePaymentMethod
      new Date(),
      orderId
    ])

    console.log(`Order ${orderId} updated to completed status with Stripe payment details.`)
  } catch (error) {
    console.error('Error updating order to completed:', error)
    throw error
  }
}

async function handleFailedPayment(db, paymentIntent) {
  // Log failed payment for monitoring
  console.log('Payment failed for payment intent:', paymentIntent.id)

  // You can add additional logic here to handle failed payments
  // For example, sending notifications, updating order status, etc.
}
