import { NextResponse } from 'next/server'

import { createConnection } from '@/configs/dbConnect'

export async function POST(request) {
  let db

  try {
    const body = await request.json()

    const { user_id, prefix, first_name, last_name, password, email, mobile, profile_picture } = body

    // Validate required fields
    if (!user_id || !first_name || !last_name || !email || !mobile) {
      return NextResponse.json(
        {
          error: 'Missing required fields: user_id, first_name, last_name, email, mobile are required'
        },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          error: 'Invalid email format'
        },
        { status: 400 }
      )
    }

    // Validate mobile format (basic validation)
    const mobileRegex = /^[0-9]{9,15}$/

    if (!mobileRegex.test(mobile.replace(/[^\d]/g, ''))) {
      return NextResponse.json(
        {
          error: 'Invalid mobile number format'
        },
        { status: 400 }
      )
    }

    db = await createConnection()

    // Prepare the update query
    let updateQuery =
      'UPDATE `hr_users` SET `prefix`=?, `first_name`=?, `last_name`=?, `email`=?, `mobile`=?, `profile_picture`=?'
    let queryParams = [prefix || null, first_name, last_name, email, mobile, profile_picture || null]

    // Add password to update if provided
    if (password && password.trim() !== '') {
      updateQuery += ', `password`=?'
      queryParams.push(password) // Note: You should hash the password before storing
    }

    updateQuery += ' WHERE id = ?'
    queryParams.push(user_id)

    // Execute the update query
    const [result] = await db.query(updateQuery, queryParams)

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          error: 'User not found or no changes made'
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        message: 'Customer details updated successfully',
        success: true,
        affectedRows: result.affectedRows
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error updating customer details:', error)

    // Handle specific database errors
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        {
          error: 'Email or mobile number already exists'
        },
        { status: 409 }
      )
    }

    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  })
}
