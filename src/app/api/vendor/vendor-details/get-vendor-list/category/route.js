import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  let db

  try {
    const reqBody = await request.json()
    const { productSubcategoryId } = reqBody

    // Validate required fields
    if (!productSubcategoryId) {
      return NextResponse.json({ success: false, message: 'Product subcategory ID is required' }, { status: 400 })
    }

    // Validate that productSubcategoryId is a valid number/string
    if (typeof productSubcategoryId !== 'string' && typeof productSubcategoryId !== 'number') {
      return NextResponse.json(
        { success: false, message: 'Product subcategory ID must be a valid identifier' },
        { status: 400 }
      )
    }

    // Create database connection
    db = await createConnection()

    // SQL query to get vendors and products by subcategory
    const sql = `
      SELECT 
        p.pid,
        p.product_name,
        p.product_image,
        p.product_short,
        p.brand,
        p.mrp_price,
        p.price,
        p.vendor_id,
        p.product_cat,
        p.product_sub_cat,
        u.company_name,
        u.latitude,
        u.longitude,
        u.address,
        u.rating,
        u.rating_user
      FROM hr_product p
      JOIN hr_users u ON u.id = p.vendor_id
      WHERE p.product_sub_cat = ? 
        AND p.is_active = 1 
        AND p.stock_quantity > 0
      ORDER BY u.company_name DESC
    `

    const [rows] = await db.query(sql, [productSubcategoryId])

    console.log(`Found ${rows.length} products for subcategory ${productSubcategoryId}`)

    // Check if any vendors found
    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: true,
          message: 'No vendors found for this subcategory',
          data: []
        },
        { status: 200 }
      )
    }

    // Group products by vendor
    const vendorMap = new Map()

    rows.forEach(row => {
      const vendorId = row.vendor_id

      if (!vendorMap.has(vendorId)) {
        vendorMap.set(vendorId, {
          vendor_id: vendorId,
          company_name: row.company_name,
          latitude: row.latitude,
          longitude: row.longitude,
          phone: row.phone,
          email: row.email,
          address: row.address,
          rating: row.rating,
          rating_user: row.rating_user,
          products: []
        })
        console.log(`Added new vendor: ${row.company_name} (ID: ${vendorId})`)
      }

      // Add product to vendor's product list
      vendorMap.get(vendorId).products.push({
        id: row.pid,
        product_name: row.product_name,
        product_description: row.product_short,
        product_price: row.price,
        mrp_price: row.mrp_price,
        product_image: row.product_image,
        brand: row.brand,
        product_sub_cat: row.product_sub_cat,
        product_cat: row.product_cat,
        created_at: row.created_at,
        updated_at: row.updated_at
      })
    })

    // Convert map to array
    const vendorsWithProducts = Array.from(vendorMap.values())

    console.log(`Returning ${vendorsWithProducts.length} vendors with total ${rows.length} products`)
    console.log(
      'Vendor details:',
      vendorsWithProducts.map(v => ({
        name: v.company_name,
        id: v.vendor_id,
        productCount: v.products.length
      }))
    )

    return NextResponse.json({
      success: true,
      message: `Found ${vendorsWithProducts.length} vendors with products`,
      data: vendorsWithProducts,
      total_vendors: vendorsWithProducts.length,
      total_products: rows.length
    })
  } catch (error) {
    console.error('Error fetching vendors by category:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Database query failed'
      },
      { status: 500 }
    )
  }

  // Note: Don't close the connection pool here as it's shared across all requests
  // The pool will manage connections automatically
}
