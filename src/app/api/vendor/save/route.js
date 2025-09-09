import fs from 'fs'
import path from 'path'
import { createConnection } from '@/configs/dbConnect'
import bcrypt from 'bcryptjs'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData?.()
    let filePaths = {}

    const imageFieldMap = {
      vendorImage: 'profile_picture',
      owner_id_doc: 'owner_id_doc',
      nif_doc: 'nif_doc',
      health_license: 'health_license',
      shop_logo: 'shop_logo',
      shop_banner: 'shop_banner',
      bank_doc: 'bank_doc'
    }

    let fileFields = Object.values(imageFieldMap)

    if (formData) {
      for (const [frontendField, backendField] of Object.entries(imageFieldMap)) {
        const file = formData.get(frontendField)
        if (file && file.name) {
          const buffer = Buffer.from(await file.arrayBuffer())
          const uploadDir = path.join(process.cwd(), 'uploads', 'vendor')
          if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

          const imageNumber = Math.floor(Math.random() * 1000000)
          const fileName = `${Date.now()}_${imageNumber}_${file.name}`
          const filePath = path.join(uploadDir, fileName)

          fs.writeFileSync(filePath, buffer)
          filePaths[backendField] = `${fileName}`
        }
      }
    }

    let data
    if (formData) {
      const jsonString = formData.get('data')
      data = jsonString ? JSON.parse(jsonString) : {}
    } else {
      data = await request.json()
    }

    const allowedColumns = [
      'prefix', 'first_name', 'last_name', 'password', 'email', 'country_code', 'mobile',
      'pincode', 'latitude', 'longitude', 'role_id', 'profile_picture', 'is_login_active',
      'is_active', 'bank_id', 'account_no', 'shop_name', 'address', 'business_name',
      'company_name', 'nif', 'business_person', 'contact_mail', 'contact_mobile', 'nif_doc',
      'health_license', 'shop_logo', 'shop_banner', 'bank_doc', 'owner_id_doc'
    ]

    const insertData = {}
    for (const key of allowedColumns) {
      if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
        insertData[key] = data[key]
      }
    }

    for (const field of fileFields) {
      if (filePaths[field]) {
        insertData[field] = filePaths[field]
      }
    }

    if (insertData.password) {
      const salt = await bcrypt.genSalt(10)
      insertData.password = await bcrypt.hash(insertData.password, salt)
    }

    if (Object.keys(insertData).length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'No valid fields to insert.' }), { status: 400 })
    }

    const db = await createConnection()

    // 🔍 Check if user exists by email or mobile
    const [existingRows] = await db.execute(
      'SELECT id FROM hr_users WHERE email = ? OR mobile = ?',
      [insertData.email, insertData.mobile]
    )

    if (existingRows.length > 0) {
      // ✅ UPDATE
      const existingId = existingRows[0].id
      const updateColumns = Object.keys(insertData).map(key => `${key} = ?`).join(', ')
      const updateValues = [...Object.values(insertData), existingId]

      const updateSQL = `UPDATE hr_users SET ${updateColumns} WHERE id = ?`
      await db.execute(updateSQL, updateValues)

      return new Response(
        JSON.stringify({ status: 200, message: 'Vendor updated successfully', updatedId: existingId }),
        { status: 200 }
      )
    } else {
      // ➕ INSERT
      const columns = Object.keys(insertData)
      const values = Object.values(insertData)
      const placeholders = columns.map(() => '?').join(', ')
      const insertSQL = `INSERT INTO hr_users (${columns.join(', ')}) VALUES (${placeholders})`

      const [result] = await db.execute(insertSQL, values)

      return new Response(
        JSON.stringify({ status: 200, message: 'Vendor inserted successfully', insertId: result.insertId }),
        { status: 200 }
      )
    }
  } catch (error) {
    console.error('Error saving vendor:', error)
    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    })
  }
}


/* import fs from 'fs'
import path from 'path'

import { createConnection } from '@/configs/dbConnect'
import { encode } from '@/configs/encryption'
import bcrypt from 'bcryptjs'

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

    // Map frontend image field names to backend DB field names
    const imageFieldMap = {
      vendorImage: 'profile_picture',
      owner_id_doc: 'owner_id_doc',
      nif_doc: 'nif_doc',
      health_license: 'health_license',
      shop_logo: 'shop_logo',
      shop_banner: 'shop_banner',
      bank_doc: 'bank_doc'
    }

    let fileFields = Object.values(imageFieldMap)
    let filePaths = {}

    if (formData) {
      for (const [frontendField, backendField] of Object.entries(imageFieldMap)) {
        const file = formData.get(frontendField)

        if (file && file.name) {
          const buffer = Buffer.from(await file.arrayBuffer())
          const uploadDir = path.join(process.cwd(), 'uploads', 'vendor')

          if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

          // Add a random number to filename for uniqueness
          const imageNumber = Math.floor(Math.random() * 1000000)
          const fileName = `${Date.now()}_${imageNumber}_${file.name}`
          const filePath = path.join(uploadDir, fileName)

          fs.writeFileSync(filePath, buffer)
          filePaths[backendField] = `${fileName}`
        }
      }
    }

    // Parse JSON body for other fields
    let data

    if (formData) {
      // If formData, get JSON fields from a 'data' field
      const jsonString = formData.get('data')

      data = jsonString ? JSON.parse(jsonString) : {}
    } else {
      data = await request.json()
    }

    const allowedColumns = [
      'prefix',
      'first_name',
      'last_name',
      'password',
      'email',
      'country_code',
      'mobile',
      'pincode',
      'latitude',
      'longitude',
      'role_id',
      'profile_picture',
      'is_login_active',
      'is_active',
      'bank_id',
      'account_no',
      'shop_name',
      'address',
      'business_name',
      'company_name',
      'nif',
      'business_person',
      'contact_mail',
      'contact_mobile',
      'nif_doc',
      'health_license',
      'shop_logo',
      'shop_banner',
      'bank_doc',
      'owner_id_doc'

      // Add any other fields you want to support from the frontend form
    ]

    const insertData = {}

    for (const key of allowedColumns) {
      if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
        insertData[key] = data[key]
      }
    }

    // Set file paths for all file fields
    for (const field of fileFields) {
      if (filePaths[field]) {
        insertData[field] = filePaths[field]
      }
    }

    // Special handling for password encryption
    //if (insertData.password) {
      //insertData.password = encode(insertData.password)
    //}
if (insertData.password) {
  const salt = await bcrypt.genSalt(10)
  insertData.password = await bcrypt.hash(insertData.password, salt)
}

    // If no fields to insert
    if (Object.keys(insertData).length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'No valid fields to insert.' }), { status: 400 })
    }

    const db = await createConnection()
    const columns = Object.keys(insertData)
    const values = Object.values(insertData)
    const placeholders = columns.map(() => '?').join(', ')
    const sql = `INSERT INTO hr_users (${columns.join(', ')}) VALUES (${placeholders})`

    console.log('Insert data:', insertData)
    const [result] = await db.execute(sql, values)

    return new Response(
      JSON.stringify({ status: 200, message: 'Vendor saved successfully', insertId: result.insertId }),
      { status: 200 }
    )
  } catch (error) {
    console.error(error)

    return new Response(JSON.stringify({ status: 500, message: 'Internal Server Error', error: error.message }), {
      status: 500
    })
  }
}
 */