import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  let db

  try {
    db = await createConnection()

    const { vendorId, userId } = await request.json()

    if (!vendorId || !userId) {
      return NextResponse.json(
        {
          status: 400,
          message: 'Vendor ID and User ID are required'
        },
        { status: 400 }
      )
    }

    //console.log('Fetching checkout details for:', { vendorId, userId })

    // Query to get checkout details with vendor and user information
    const query = `
      SELECT 
      hcoi.*,
      hu.shop_open_time,
      hu.shop_close_time,
      hu.is_active,
      hu.latitude,
      hu.longitude,
      hu.shop_logo,
      hu.company_name
      FROM hr_cart_order_item AS hcoi
      JOIN hr_users AS hu 
      ON hcoi.vendor_id = hu.id
      WHERE hcoi.vendor_id = ?
      AND hcoi.user_id = ? `

    const [rows] = await db.execute(query, [vendorId, userId])

    //console.log('Checkout details query result:', rows)

    if (rows.length === 0) {
      return NextResponse.json(
        {
          status: 404,
          message: 'No checkout details found for this vendor and user',
          data: null
        },
        { status: 404 }
      )
    }

    // Group data by vendor (should be single vendor in this case)
    const vendorInfo = {
      id: rows[0].vendor_id,
      name: rows[0].company_name,
      logo: rows[0].shop_logo,
      address: rows[0].vendor_address,
      openTime: rows[0].shop_open_time,
      closeTime: rows[0].shop_close_time,
      vendorLatitude: parseFloat(rows[0].vendor_latitude || 0),
      vendorLongitude: parseFloat(rows[0].vendor_longitude || 0),
      deliveryFee: parseFloat(rows[0].delivery_fee || 0),
      taxRate: parseFloat(rows[0].tax_rate || 0),
      cartId: rows[0].coid
    }

    const userInfo = {
      id: rows[0].user_id,
      fullname: rows[0].user_fullname,
      email: rows[0].user_email,
      mobile: rows[0].user_mobile
    }

    const products = rows.map(row => ({
      id: row.product_id,
      cartId: row.coid,
      name: row.product_name,
      desc: row.product_description,
      price: parseFloat(row.unit_price || 0),
      img: row.product_image,
      qty: parseInt(row.quantity || 0),
      max: parseInt(row.product_max_qty || 99),
      subTotal: parseFloat(row.sub_total || 0),
      totalAmount: parseFloat(row.total_price || 0)
    }))

    // Calculate totals
    const subtotal = products.reduce((sum, product) => sum + product.subTotal, 0)
    const tax = subtotal * vendorInfo.taxRate
    const delivery = vendorInfo.deliveryFee
    const total = subtotal + tax + delivery

    const checkoutDetails = {
      vendor: vendorInfo,
      user: userInfo,
      products: products,
      summary: {
        subtotal,
        tax,
        delivery,
        total
      }
    }

    console.log('Checkout details:', checkoutDetails)
    console.log('Vendor data:', vendorInfo)
    console.log('User data:', userInfo)
    console.log('Products data:', products)
    console.log('Summary data:', checkoutDetails.summary)

    return NextResponse.json(
      {
        status: 200,
        message: 'Checkout details retrieved successfully',
        data: checkoutDetails
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching checkout details:', error)

    return NextResponse.json(
      {
        status: 500,
        message: 'Internal server error',
        error: error.message
      },
      { status: 500 }
    )
  }
}
