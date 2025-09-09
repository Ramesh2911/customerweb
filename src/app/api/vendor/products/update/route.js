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

export async function PUT(request) {
  try {
    // Handle file upload if present
    const formData = await request.formData?.()
    let productImagePath = ''

    if (formData) {
      const file = formData.get('product_image')

      if (file && file.name) {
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
        productImagePath = `/uploads/products/${fileName}`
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
      'vendor_id',
      'product_name',
      'product_short',
      'product_desc',
      'mrp_price',
      'price',
      'sku',
      'brand',
      'stock_quantity',
      'product_unit_id',
      'is_active',
      'product_image'
    ]

    const updateData = {}

    for (const key of allowedColumns) {
      if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
        updateData[key] = data[key]
      }
    }

    // Set product_image path if uploaded
    if (productImagePath) {
      updateData.product_image = productImagePath
    }

    // Default is_active to 1 if not set
    if (!('is_active' in updateData)) {
      updateData.is_active = 1
    }

    if (!data.pid) {
      return new Response(JSON.stringify({ status: 400, message: 'Product ID (pid) is required for update.' }), {
        status: 400
      })
    }

    if (Object.keys(updateData).length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'No valid fields to update.' }), { status: 400 })
    }

    const db = await createConnection()
    const columns = Object.keys(updateData)
    const values = Object.values(updateData)
    const setClause = columns.map(col => `${col} = ?`).join(', ')
    const sql = `UPDATE hr_product SET ${setClause} WHERE pid = ?`

    values.push(data.pid)

    const [result] = await db.execute(sql, values)

    return new Response(
      JSON.stringify({
        success: true,
        status: 200,
        message: 'Product updated successfully',
        affectedRows: result.affectedRows
      }),
      { status: 200 }
    )
  } catch (error) {
    console.error(error)

    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    })
  }
}
