import fs from 'fs'

import formidable from 'formidable'

import { createConnection } from '@/configs/dbConnect'
import { encode } from '@/configs/encryption'

export const config = {
  api: {
    bodyParser: false
  }
}

// List of allowed columns in hr_user table (from your screenshot)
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
  'contact_mobile'

  // Add any other fields you want to support from the frontend form
]

export async function POST(request) {
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ status: 405, message: 'Method Not Allowed' }), { status: 405 })
  }

  try {
    const db = await createConnection()
    const form = formidable({ multiples: false })

    const formData = await new Promise((resolve, reject) => {
      form.parse(request, (err, fields, files) => {
        if (err) reject(err)
        else resolve({ fields, files })
      })
    })

    const { fields, files } = formData
    const insertData = {}

    for (const key of allowedColumns) {
      if (fields[key] !== undefined && fields[key] !== null && fields[key] !== '') {
        insertData[key] = fields[key]
      }
    }

    // Handle file upload (profile_picture)
    if (files.profile_picture) {
      const file = files.profile_picture
      const data = fs.readFileSync(file.filepath)
      const uploadDir = 'public/uploads/'

      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

      const fileName = Date.now() + '_' + file.originalFilename
      const filePath = uploadDir + fileName

      fs.writeFileSync(filePath, data)
      insertData.profile_picture = '/uploads/' + fileName
    }

    // Special handling for password encryption
    if (insertData.password) {
      insertData.password = encode(insertData.password)
    }

    // If no fields to insert
    if (Object.keys(insertData).length === 0) {
      return new Response(JSON.stringify({ status: 400, message: 'No valid fields to insert.' }), { status: 400 })
    }

    const columns = Object.keys(insertData)
    const values = Object.values(insertData)
    const placeholders = columns.map(() => '?').join(', ')

    const sql = `INSERT INTO hr_users (${columns.join(', ')}) VALUES (${placeholders})`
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
