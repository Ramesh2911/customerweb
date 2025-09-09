import { NextResponse } from 'next/server'

export async function GET() {
  const response = NextResponse.json({
    message: 'Logout successful',
    success: true,
    status: 200
  })

  response.cookies.set('token', '', {
    expires: new Date(0), // Expire immediately
    path: '/'
  })

  return response
}
