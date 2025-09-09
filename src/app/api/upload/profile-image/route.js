import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

import { NextResponse } from 'next/server'

export async function POST(request) {
  try {
    const formData = await request.formData()
    const file = formData.get('profile_image')
    const userId = formData.get('user_id')

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generate unique filename
    const timestamp = Date.now()
    const fileExtension = path.extname(file.name)
    const fileName = `profile_${userId}_${timestamp}${fileExtension}`

    // Create the upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), 'asset', 'profile')

    try {
      await mkdir(uploadDir, { recursive: true })
    } catch (error) {
      // Directory might already exist
      console.log('Directory creation info:', error.message)
    }

    // Save the file
    const filePath = path.join(uploadDir, fileName)

    await writeFile(filePath, buffer)

    console.log('File uploaded successfully:', fileName)

    return NextResponse.json({
      message: 'Profile image uploaded successfully',
      success: true,
      fileName: fileName,
      filePath: `/asset/profile/${fileName}`
    })
  } catch (error) {
    console.error('Error uploading profile image:', error)

    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 })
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
