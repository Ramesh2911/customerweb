import { createConnection } from '@/configs/dbConnect'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  try {
    const { orderDetails, isStripeOrder, stripeSessionId } = await request.json()

    console.log('Received order details:', JSON.stringify(orderDetails, null, 2))

    if (isStripeOrder) {
      console.log('🔵 Processing STRIPE ORDER from webhook')
      console.log('Stripe Session ID:', stripeSessionId)
    } else {
      console.log('🟢 Processing REGULAR ORDER')
    }

    if (!orderDetails || !Array.isArray(orderDetails.products) || orderDetails.products.length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'Invalid order data.' }), { status: 400 })
    }

    const db = await createConnection()

    // 1. Insert into `hr_order`
    const {
      userID,
      paymentMethod,
      subtotal,
      total,
      deliveryFee = 0,
      taxAmount = 0,
      discount = 0,
      products,
      notes = '',

      // Address details from selected address
      selectedAddress,

      // User details
      customerName,
      customerMobile
    } = orderDetails

    // For simplicity, taking vendor_id from the first product
    const vendor_id = products[0]?.vendor_id || 0

    // Format address from selectedAddress object
    let shipping_address = ''
    let billing_address = ''
    let full_name = customerName || ''
    let mobile = customerMobile || ''

    if (selectedAddress) {
      // If address is provided as an object with separate fields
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
        // If address is provided as a string
        shipping_address = selectedAddress
      }
    } else {
      // Fallback to individual address fields if provided
      const addressParts = [
        orderDetails.apartment || orderDetails.house,
        orderDetails.address || orderDetails.street,
        orderDetails.city,
        orderDetails.district,
        orderDetails.country,
        orderDetails.postcode || orderDetails.postal_code
      ].filter(Boolean)

      shipping_address = addressParts.join(', ')
    }

    billing_address = shipping_address // Use same address for billing

    console.log('Inserting order with values:', {
      userID,
      vendor_id,
      subtotal,
      deliveryFee,
      taxAmount,
      discount,
      total,
      paymentMethod,
      full_name,
      mobile,
      shipping_address,
      billing_address,
      notes
    })

    // Validate total calculation
    const calculatedTotal =
      parseFloat(subtotal || 0) + parseFloat(deliveryFee || 0) + parseFloat(taxAmount || 0) - parseFloat(discount || 0)

    console.log('Total validation:', {
      provided_total: total,
      calculated_total: calculatedTotal,
      breakdown: {
        subtotal: parseFloat(subtotal || 0),
        deliveryFee: parseFloat(deliveryFee || 0),
        taxAmount: parseFloat(taxAmount || 0),
        discount: parseFloat(discount || 0)
      },
      difference: Math.abs(parseFloat(total || 0) - calculatedTotal)
    })

    // Calculate total product price by summing unit_price * quantity for each product
    const totalProductPrice = products.reduce((sum, item) => {
      const unitPrice = parseFloat(item.unit_price || item.price || 0)
      const quantity = parseInt(item.quantity || 1)

      return sum + unitPrice * quantity
    }, 0)

    // Use totalProductPrice for product_amount in hr_order
    const orderInsertQuery = `
      INSERT INTO hr_order 
      (user_id, vendor_id, product_amount, delivery_amount, discount, tax_amount, total_amount, payment_method, full_name, mobile, shipping_address, billing_address, shipped_at, paid_at, notes, currency, payment_status, stripe_payment_id, stripe_customer_id, stripe_payment_method, delivery_accept_latitude, delivery_accept_longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    const orderValues = [
      userID,
      vendor_id,
      subtotal, // product_amount
      deliveryFee, // delivery_amount
      discount,
      taxAmount, // tax_amount
      total, // total_amount (includes delivery fee)
      0, // payment_method (send 0 instead of card)
      full_name,
      mobile,
      shipping_address,
      billing_address,
      shipping_address, // shipped_at should be same as shipping_address
      new Date(), // paid_at
      notes,
      orderDetails.currency || 'EUR', // currency
      orderDetails.paymentStatus || (orderDetails.stripePaymentId ? 'completed' : 'pending'), // payment_status
      orderDetails.stripePaymentId || null, // stripe_payment_id
      orderDetails.stripeCustomerId || null, // stripe_customer_id
      orderDetails.stripePaymentMethod || paymentMethod, // stripe_payment_method
      0.0, // delivery_accept_latitude
      0.0 // delivery_accept_longitude
    ]

    const [orderResult] = await db.execute(orderInsertQuery, orderValues)
    const orderID = orderResult.insertId

    // 2. Insert each product into `hr_order_item`
    const itemInsertQuery = `
      INSERT INTO hr_order_item 
      (order_id, product_id, product_name, sku, quantity, unit_price, discount, total_price, tax_amount, total_amount, vendor_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    for (const item of products) {
      const {
        product_id,
        productId,
        product_name,
        sku = '',
        quantity,
        unit_price,
        price,
        total_price,
        totalAmount,
        tax_amount = 0,
        discount = 0,
        vendor_id
      } = item

      // Use appropriate field names based on what's available
      const finalProductId = product_id || productId
      const finalUnitPrice = parseFloat(unit_price || price || 0)
      const finalQuantity = parseInt(quantity || 1)
      const finalDiscount = parseFloat(discount || 0)
      const finalTaxAmount = parseFloat(tax_amount || 0)

      // Calculate total price if not provided: (unitPrice * quantity) - discount + tax
      let finalTotalPrice = parseFloat(total_price || totalAmount || 0)

      if (finalTotalPrice === 0) {
        finalTotalPrice = finalUnitPrice * finalQuantity - finalDiscount + finalTaxAmount
      }

      const finalTotalAmount = finalTotalPrice // total_amount same as total_price

      console.log(`Processing product ${finalProductId}:`, {
        original: item,
        calculated: {
          productId: finalProductId,
          unitPrice: finalUnitPrice,
          quantity: finalQuantity,
          discount: finalDiscount,
          taxAmount: finalTaxAmount,
          totalPrice: finalTotalPrice,
          totalAmount: finalTotalAmount
        }
      })

      const itemValues = [
        orderID,
        finalProductId,
        product_name,
        sku,
        finalQuantity,
        finalUnitPrice,
        finalDiscount,
        finalTotalPrice,
        finalTaxAmount,
        finalTotalAmount,
        vendor_id
      ]

      await db.execute(itemInsertQuery, itemValues)
    }

    // 3. Remove items from cart after successful order placement
    const coids = products.map(item => item.coid || item.cart_id || item.cartId).filter(coid => !!coid)

    if (coids.length > 0) {
      const placeholders = coids.map(() => '?').join(', ')
      const deleteQuery = `DELETE FROM hr_cart_order_item WHERE coid IN (${placeholders})`

      await db.execute(deleteQuery, coids)
      console.log(`Removed ${coids.length} items from cart`)
    }

    console.log(`Order ${orderID} placed successfully with ${products.length} products`)

    return new Response(
      JSON.stringify({
        status: 200,
        message: 'Order placed successfully',
        orderID
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('Order insert error:', error)

    return new Response(
      JSON.stringify({
        status: 500,
        message: 'Internal Server Error',
        error: error.message
      }),
      {
        status: 500
      }
    )
  }
}
