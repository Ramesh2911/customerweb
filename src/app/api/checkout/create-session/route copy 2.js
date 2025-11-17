// GET /api/checkout/get-session?session_id=...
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

import { NextResponse } from 'next/server'

import Stripe from 'stripe'

import { createConnection } from '@/configs/dbConnect'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

async function createTemporaryOrder(db, orderData) {
  const {
    userID,
    subtotal,
    total,
    deliveryFee = 0,
    products,
    selectedAddress,
    customerName,
    customerMobile,
    notes = ''
  } = orderData

  // For simplicity, taking vendor_id from the first product
  const vendor_id = products[0]?.vendor_id || 0

  // Format address
  let shipping_address = ''
  let billing_address = ''
  let full_name = customerName || ''
  let mobile = customerMobile || ''

  if (selectedAddress) {
    if (typeof selectedAddress === 'object') {
      const addressParts = [
        selectedAddress.house || selectedAddress.apartment,
        selectedAddress.street || selectedAddress.address,
        selectedAddress.city,
        selectedAddress.district,
        selectedAddress.country || selectedAddress.country_label || selectedAddress.country_code,
        selectedAddress.postal_code || selectedAddress.postcode
      ].filter(Boolean)

      shipping_address = addressParts.join(', ')
      full_name = selectedAddress.full_name || selectedAddress.name || full_name
      mobile = selectedAddress.mobile || selectedAddress.phone || mobile
    } else {
      shipping_address = selectedAddress
    }
  }

  billing_address = shipping_address

  console.log('order:', {
    userID,
    vendor_id,
    subtotal,
    total,
    deliveryFee,
    products,
    selectedAddress,
    customerName,
    customerMobile
  })

  // For now, just return a mock order ID since we're not storing in database
  // Generate a temporary order ID for Stripe metadata
  const tempOrderId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

  return tempOrderId

  // Database operations commented out below:
  /*
  // Insert temporary order with pending_payment status
  const orderInsertQuery = `
    INSERT INTO hr_order
    (user_id, vendor_id, product_amount, discount, tax_amount, total_amount, payment_method, full_name, mobile, shipping_address, billing_address, shipped_at, paid_at, notes, payment_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `

  const orderValues = [
    userID,
    vendor_id,
    subtotal,
    0, // discount
    0, // tax_amount
    total,
    'stripe',
    full_name,
    mobile,
    shipping_address,
    billing_address,
    '', // shipped_at (empty string instead of null)
    new Date(), // paid_at (set to now)
    notes,
    'pending' // payment_status
  ]

  const [orderResult] = await db.execute(orderInsertQuery, orderValues)
  const orderID = orderResult.insertId

  // Insert order items
  const itemInsertQuery = `
    INSERT INTO hr_order_item
    (order_id, product_id, product_name, sku, quantity, unit_price, discount, total_price, tax_amount, total_amount, vendor_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `

  for (const item of products) {
    const { product_id, productId, product_name, sku = '', quantity, unit_price, price, discount = 0, vendor_id } = item

    const finalProductId = product_id || productId
    const finalUnitPrice = parseFloat(unit_price || price || 0)
    const finalQuantity = parseInt(quantity || 1)
    const finalDiscount = parseFloat(discount || 0)
    const finalTotalPrice = finalUnitPrice * finalQuantity - finalDiscount

    const itemValues = [
      orderID,
      finalProductId,
      product_name,
      sku,
      finalQuantity,
      finalUnitPrice,
      finalDiscount,
      finalTotalPrice,
      0, // tax_amount
      finalTotalPrice, // total_amount
      vendor_id
    ]

    await db.execute(itemInsertQuery, itemValues)
  }

  // Remove items from cart after creating temporary order
  const coids = products.map(item => item.coid || item.cart_id || item.cartId).filter(coid => !!coid)

  if (coids.length > 0) {
    const placeholders = coids.map(() => '?').join(', ')
    const deleteQuery = `DELETE FROM hr_cart_order_item WHERE coid IN (${placeholders})`

    await db.execute(deleteQuery, coids)
    console.log(`Removed ${coids.length} items from cart for temporary order ${orderID}`)
  }

  return orderID
  */
}

export async function POST(request) {
  try {
    const { orderDetails } = await request.json()

    console.log('Creating Stripe session for order:', JSON.stringify(orderDetails, null, 2))

    if (!orderDetails || !Array.isArray(orderDetails.products) || orderDetails.products.length === 0) {
      return NextResponse.json({ status: 400, message: 'Invalid order data.' }, { status: 400 })
    }

    // Database connection commented out since we're not using database for now
    // const db = await createConnection()

    const {
      userID,
      subtotal,
      total,
      deliveryFee = 0,
      products,
      selectedAddress,
      customerName,
      customerMobile
    } = orderDetails

    // Create line items for Stripe checkout
    const lineItems = products.map(product => ({
      price_data: {
        currency: 'eur',
        product_data: {
          name: product.product_name || product.name,
          description: product.sku ? `SKU: ${product.sku}` : undefined,
          images: product.image ? [product.image] : undefined
        },
        unit_amount: Math.round(parseFloat(product.unit_price || product.price) * 100) // Convert to cents
      },
      quantity: parseInt(product.quantity || 1)
    }))

    // Add delivery fee as a separate line item if it exists
    if (parseFloat(deliveryFee) > 0) {
      lineItems.push({
        price_data: {
          currency: 'eur',
          product_data: {
            name: 'Delivery Fee',
            description: 'Delivery charges'
          },
          unit_amount: Math.round(parseFloat(deliveryFee) * 100)
        },
        quantity: 1
      })
    }

    // Create a temporary order record first (not saved to database for now)
    const tempOrderId = await createTemporaryOrder(null, {
      userID,
      paymentMethod: 'stripe',
      subtotal,
      total,
      deliveryFee,
      products,
      selectedAddress,
      customerName,
      customerMobile,
      notes: orderDetails.notes || ''
    })

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_DOMAIN || 'http://localhost:3000'}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_DOMAIN || 'http://localhost:3000'}/checkout/cancelled`,
      customer_email: orderDetails.customerEmail, // Optional: if you have customer email
      metadata: {
        orderId: tempOrderId,
        userID: userID ? userID.toString() : 'guest',

        // Store only essential data due to 500 char limit per value
        orderTotal: total.toString(),
        orderSubtotal: subtotal.toString(),
        customerName: customerName || '',
        productCount: products.length.toString()
      },
      shipping_address_collection: {
        allowed_countries: ['PT', 'ES', 'FR', 'DE', 'IT', 'NL', 'BE', 'LU'] // Add your target countries
      },
      billing_address_collection: 'required',
      phone_number_collection: {
        enabled: true
      },
      customer_creation: 'if_required',
      invoice_creation: {
        enabled: true
      },
      allow_promotion_codes: true
    })

    console.log('Stripe session created:', session.id)

    return NextResponse.json({
      status: 200,
      message: 'Stripe session created successfully',
      sessionId: session.id,
      sessionUrl: session.url
    })
  } catch (error) {
    console.error('Stripe session creation error:', error)

    return NextResponse.json(
      {
        status: 500,
        message: 'Failed to create payment session',
        error: error.message
      },
      { status: 500 }
    )
  }
}
