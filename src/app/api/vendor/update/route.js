import fs from 'fs'
import path from 'path'

import bcrypt from 'bcryptjs'

import { createConnection } from '@/configs/dbConnect'

export const segmentConfig = {
  api: {
    bodyParser: false
  }
}

export async function POST(request) {
  try {
    // Parse multipart form data
    const formData = await request.formData?.()
    let filePaths = {}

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

    // Handle file uploads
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

    // Parse JSON data
    let data

    if (formData) {
      const jsonString = formData.get('data')

      data = jsonString ? JSON.parse(jsonString) : {}
    } else {
      data = await request.json()
    }

    // Require vendor id for update
    const vendorId = data.vid || data.id

    if (!vendorId) {
      return new Response(JSON.stringify({ status: 400, message: 'Vendor id (vid or id) is required for update.' }), {
        status: 400
      })
    }

    // Only allow specific columns
    const allowedColumns = [
      'prefix',
      'first_name',
      'last_name',
      'password',
      'email',
      'country_id',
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
      'business_type_id',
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
    ]

    // Build update data
    const updateData = {}

    for (const key of allowedColumns) {
      if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
        updateData[key] = data[key]
      }
    }

    for (const field of fileFields) {
      if (filePaths[field]) {
        updateData[field] = filePaths[field]
      }
    }

    // Check isAdminVerified in login token data
    // Expect frontend to send isAdminVerified in the data (from login token)
    if (data.isAdminVerified == 0 || data.isAdminVerified == '0') {
      updateData.is_active = 'P'
    }

    // Hash password if present
    if (updateData.password) {
      const salt = await bcrypt.genSalt(10)

      updateData.password = await bcrypt.hash(updateData.password, salt)
    }

    if (Object.keys(updateData).length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'No valid fields to update.' }), { status: 400 })
    }

    // Update vendor in DB
    const db = await createConnection()

    const updateColumns = Object.keys(updateData)
      .map(key => `${key} = ?`)
      .join(', ')

    const updateValues = [...Object.values(updateData), vendorId]
    const updateSQL = `UPDATE hr_users SET ${updateColumns} WHERE id = ?`

    await db.execute(updateSQL, updateValues)

    return new Response(
      JSON.stringify({ success: true, status: 200, message: 'Vendor updated successfully', updatedId: vendorId }),
      {
        status: 200
      }
    )
  } catch (error) {
    console.error('Error updating vendor:', error)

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
      'business_name',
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
