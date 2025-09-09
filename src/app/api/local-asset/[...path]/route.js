import fs from 'fs'
import path from 'path'

import { NextResponse } from 'next/server'

export async function GET(request, context) {
  const { params } = context // ✅ Avoid direct destructure in the function signature
  const filePathArray = params?.path

  if (!filePathArray || !Array.isArray(filePathArray)) {
    return new NextResponse('Invalid path', { status: 400 })
  }

  const filePath = path.join(process.cwd(), 'asset', ...filePathArray)

  if (!fs.existsSync(filePath)) {
    return new NextResponse('File not found', { status: 404 })
  }

  const ext = path.extname(filePath).toLowerCase()

  const contentTypes = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf'
  }

  const contentType = contentTypes[ext] || 'application/octet-stream'

  const fileBuffer = fs.readFileSync(filePath)

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': contentType
    }
  })
}
