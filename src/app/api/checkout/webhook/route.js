import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import Stripe from 'stripe'

import { createConnection } from '@/configs/dbConnect'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET

// Helper function to get raw body for webhook signature verification
async function getRawBody(request) {
  const chunks = []
  const reader = request.body.getReader()

  while (true) {
    const { done, value } = await reader.read()

    if (done) break

    chunks.push(value)
  }

  const uint8Array = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0))
  let offset = 0

  for (const chunk of chunks) {
    uint8Array.set(chunk, offset)
    offset += chunk.length
  }

  return uint8Array
}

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

    // Log full event payload for debugging (inspect in server logs)
    console.log('==================== STRIPE WEBHOOK DATA ====================')
    console.log(`Event ID: ${event.id}`)
    console.log(`Event Type: ${event.type}`)
    console.log(`Created: ${new Date(event.created * 1000).toISOString()}`)
    console.log(`Livemode: ${event.livemode}`)

    try {
      console.log('Full Stripe event payload:\n', JSON.stringify(event, null, 2))
    } catch (e) {
      // Fallback if circular structures or large objects
      console.log('Could not stringify full event payload', e)
    }

    console.log('============================================================')

    // Database operations commented out - just printing data for now
    // const db = await createConnection()

    // Persist incoming webhook payload for later inspection (non-fatal)
    // try {
    //   await db.execute(
    //     `INSERT INTO stripe_webhook_log (event_id, event_type, payload, received_at) VALUES (?, ?, ?, ?)`,
    //     [event.id || null, event.type || null, JSON.stringify(event), new Date()]
    //   )
    // } catch (e) {
    //   // Table may not exist or DB insert may fail; log and continue processing
    //   console.warn('Could not save webhook payload to stripe_webhook_log table:', e.message)
    // }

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

        console.log('==================== CHECKOUT SESSION COMPLETED ====================')
        console.log('Processing completed checkout session:', session.id)
        console.log('Order ID from metadata:', orderId)
        console.log('User ID from metadata:', userID)

        console.log('--- PAYMENT DETAILS ---')
        console.log('Stripe payment details:', {
          stripePaymentId,
          stripeCustomerId,
          stripePaymentMethod,
          amount_total: session.amount_total,
          amount_subtotal: session.amount_subtotal,
          currency: session.currency,
          payment_status: session.payment_status
        })

        console.log('--- CUSTOMER DETAILS ---')

        if (session.customer_details) {
          console.log('Customer Details:', {
            email: session.customer_details.email,
            name: session.customer_details.name,
            phone: session.customer_details.phone,
            tax_exempt: session.customer_details.tax_exempt,
            tax_ids: session.customer_details.tax_ids
          })
        }

        console.log('--- BILLING ADDRESS ---')

        if (session.customer_details?.address) {
          console.log('Billing Address:', session.customer_details.address)
        }

        console.log('--- SHIPPING ADDRESS ---')

        if (session.shipping_details) {
          console.log('Shipping Details:', {
            name: session.shipping_details.name,
            address: session.shipping_details.address
          })
        }

        console.log('--- SESSION URLS ---')
        console.log('URLs:', {
          success_url: session.success_url,
          cancel_url: session.cancel_url
        })

        console.log('--- SESSION CONFIGURATION ---')
        console.log('Configuration:', {
          mode: session.mode,
          submit_type: session.submit_type,
          billing_address_collection: session.billing_address_collection,
          customer_creation: session.customer_creation,
          payment_method_types: session.payment_method_types,
          payment_method_collection: session.payment_method_collection,
          invoice_creation: session.invoice_creation
        })

        console.log('--- LINE ITEMS ---')

        if (session.line_items) {
          console.log('Line Items:', session.line_items)
        }

        console.log('--- SESSION METADATA ---')
        console.log('Session metadata:', session.metadata)

        console.log('--- COMPLETE SESSION OBJECT ---')

        try {
          console.log('Complete Session Object:', JSON.stringify(session, null, 2))
        } catch (e) {
          console.log('Could not stringify complete session object:', e.message)
        }

        console.log('================================================================')

        // **CREATE ORDER AFTER SUCCESSFUL PAYMENT**
        try {
          // Since we can't store complete order data in metadata (500 char limit),
          // we'll reconstruct order data from session details and metadata

          const orderData = {
            userID: userID,
            paymentMethod: 'card',
            total: session.amount_total / 100, // Convert from cents
            subtotal: session.amount_subtotal / 100,
            deliveryFee: (session.amount_total - session.amount_subtotal) / 100, // Calculate delivery fee
            currency: session.currency,
            discount: 0,
            notes: 'Order created from Stripe payment',

            // Customer information - prioritize our metadata over Stripe collected data
            customerName: session.metadata.customerName || session.customer_details?.name || 'Customer',
            customerEmail: session.metadata.customerEmail || session.customer_details?.email || '',
            customerMobile: session.metadata.customerPhone || session.customer_details?.phone || '',

            // Address information - prioritize checkout address data over Stripe collected address
            selectedAddress: session.metadata.customerName
              ? {
                  // We have checkout data - use metadata info and reconstruct from localStorage if needed
                  full_name: session.metadata.customerName,
                  house: 'Address from checkout', // Placeholder - actual address will come from localStorage
                  street: '',
                  city: session.metadata.shippingCity || '',
                  district: '',
                  country: session.metadata.shippingCountry || 'PT',
                  postal_code: ''
                }
              : session.shipping_details
                ? {
                    // Fallback to Stripe collected address
                    full_name: session.shipping_details.name,
                    house: session.shipping_details.address.line1 || '',
                    street: session.shipping_details.address.line2 || '',
                    city: session.shipping_details.address.city || '',
                    district: session.shipping_details.address.state || '',
                    country: session.shipping_details.address.country || '',
                    postal_code: session.shipping_details.address.postal_code || ''
                  }
                : {
                    // Last resort - default values
                    full_name: session.customer_details?.name || 'Customer',
                    house: 'Address not provided',
                    street: '',
                    city: '',
                    district: '',
                    country: 'PT',
                    postal_code: ''
                  },

            // Products - we'll need to reconstruct from line items
            products: []
          }

          // Extract products from Stripe line items if available
          if (session.line_items && session.line_items.data) {
            orderData.products = session.line_items.data
              .filter(item => !item.description || !item.description.includes('Delivery')) // Exclude delivery fee items
              .map((item, index) => ({
                product_id: index + 1, // We'll need to map this properly
                productId: index + 1,
                product_name: item.description || item.price.product.name,
                sku: '',
                quantity: item.quantity,
                unit_price: item.price.unit_amount / 100,
                price: item.price.unit_amount / 100,
                total_price: (item.price.unit_amount * item.quantity) / 100,
                totalAmount: (item.price.unit_amount * item.quantity) / 100,
                discount: 0,
                vendor_id: 1 // Default vendor ID - you may need to adjust this
              }))
          } else {
            // Fallback if line items not available
            console.warn('No line items available, creating minimal order')
            orderData.products = [
              {
                product_id: 1,
                productId: 1,
                product_name: 'Stripe Payment',
                sku: '',
                quantity: 1,
                unit_price: session.amount_subtotal / 100,
                price: session.amount_subtotal / 100,
                total_price: session.amount_subtotal / 100,
                totalAmount: session.amount_subtotal / 100,
                discount: 0,
                vendor_id: 1
              }
            ]
          }

          // Add Stripe payment details to order data
          orderData.stripePaymentId = stripePaymentId
          orderData.stripeCustomerId = stripeCustomerId
          orderData.stripePaymentMethod = stripePaymentMethod
          orderData.paymentStatus = session.payment_status || 'NA'

          console.log('Creating order with reconstructed data:', orderData)

          // Call the existing place-order API to create the order
          const orderResponse = await fetch(
            `${process.env.NEXT_PUBLIC_DOMAIN || 'http://localhost:3000'}/api/order/place-order`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                orderDetails: orderData,
                isStripeOrder: true,
                stripeSessionId: session.id
              })
            }
          )

          const orderResult = await orderResponse.json()

          if (orderResult.status === 200) {
            console.log('✅ Order created successfully via webhook:', orderResult.orderId || orderResult.message)
          } else {
            console.error('❌ Failed to create order via webhook:', orderResult.message)
          }
        } catch (orderError) {
          console.error('❌ Error creating order in webhook:', orderError)

          // Don't throw error here - payment was successful, just log the issue
        }

        console.log('================================================================')

        // Database update commented out - just printing data for now
        // await updateOrderToCompleted(db, orderId, stripePaymentId, stripeCustomerId, stripePaymentMethod)
        break

      case 'payment_intent.payment_failed':
        const paymentIntent = event.data.object

        console.log('==================== PAYMENT FAILED ====================')
        console.log('Payment failed:', paymentIntent.id)
        console.log('Payment Intent details:', {
          id: paymentIntent.id,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          last_payment_error: paymentIntent.last_payment_error,
          metadata: paymentIntent.metadata
        })
        console.log('=======================================================')

        // Database operations commented out - just printing data for now
        // await handleFailedPayment(db, paymentIntent)
        break

      default:
        console.log(`==================== UNHANDLED EVENT ====================`)
        console.log(`Unhandled event type: ${event.type}`)
        console.log('Event data object:', event.data.object)
        console.log('=========================================================')
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook processing error:', error)

    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

async function updateOrderToCompleted(db, orderId, stripePaymentId, stripeCustomerId, stripePaymentMethod) {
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

    await db.execute(updateQuery, [stripePaymentId, stripeCustomerId, stripePaymentMethod, new Date(), orderId])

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
