import fs from 'fs'
import path from 'path'

import { createConnection } from '@/configs/dbConnect'

// Remove deprecated export const config
// Instead, use the new segment config export
export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  try {
    // Handle file upload if present
    const formData = await request.formData?.()
    let profilePicturePath = ''

    // Only one image field: product_image
    let productImagePath = ''

    if (formData) {
      const file = formData.get('product_image')

      if (file && file.name) {
        // Only allow jpg/jpeg
        const ext = path.extname(file.name).toLowerCase()

        if (ext !== '.jpg' && ext !== '.jpeg') {
          return new Response(JSON.stringify({ status: 400, message: 'Only JPG images are allowed.' }), { status: 400 })
        }

        const buffer = Buffer.from(await file.arrayBuffer())
        const uploadDir = path.join(process.cwd(), 'uploads', 'products')

        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })
        const imageNumber = Math.floor(Math.random() * 1000000)
        const fileName = `${Date.now()}_${imageNumber}_${file.name}`
        const filePath = path.join(uploadDir, fileName)

        fs.writeFileSync(filePath, buffer)
        productImagePath = fileName
      }
    }

    // Parse JSON body for other fields
    let data

    if (formData) {
      const jsonString = formData.get('data')

      data = jsonString ? JSON.parse(jsonString) : {}
    } else {
      data = await request.json()
    }

    // Only allow columns for hr_product table
    const allowedColumns = [
      'product_cat',
      'product_sub_cat',
      'vendor_id',
      'product_name',
      'product_short',
      'product_desc',
      'mrp_price',
      'price',
      'sku',
      'brand',
      'stock_quantity',
      'product_unit',
      'is_active',
      'product_image'
    ]

    const insertData = {}

    for (const key of allowedColumns) {
      if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
        insertData[key] = data[key]
      }
    }

    // Set product_image path if uploaded
    if (productImagePath) {
      insertData.product_image = `/uploads/products/${productImagePath}`
    }

    // Default is_active to 1 if not set
    if (!('is_active' in insertData)) {
      insertData.is_active = 1
    }

    if (Object.keys(insertData).length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'No valid fields to insert.' }), { status: 400 })
    }

    const db = await createConnection()
    const columns = Object.keys(insertData)
    const values = Object.values(insertData)
    const placeholders = columns.map(() => '?').join(', ')
    const sql = `INSERT INTO hr_product (${columns.join(', ')}) VALUES (${placeholders})`

    console.log('Insert data:', insertData)
    const [result] = await db.execute(sql, values)

    return new Response(
      JSON.stringify({ status: 200, message: 'Product saved successfully', insertId: result.insertId }),
      { status: 200 }
    )
  } catch (error) {
    console.error(error)

    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    })
  }
}
