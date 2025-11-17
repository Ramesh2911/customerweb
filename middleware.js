import { NextResponse } from 'next/server'

export function middleware(req) {
  const url = req.nextUrl

  const token = req.cookies.get('token')

  // Allow API routes, static files, and Next.js internal routes to bypass middleware
  if (
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/images') ||
    url.pathname.startsWith('/_next/') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('.js') ||
    url.pathname === '/favicon.ico'
  ) {
    return NextResponse.next()
  }

  // Skip middleware for /sign-in and /logout routes
  if (
    url.pathname.startsWith('/sign-in') ||
    url.pathname.startsWith('/login') ||
    url.pathname.startsWith('/logout') ||
    url.pathname.startsWith('/register') ||
    url.pathname.startsWith('/verify-otp')
  ) {
    return NextResponse.next()
  }

  // Redirect if token is missing or empty
  if (!token || !token.value) {
    console.log('Token not found, redirecting to sign-in')

    return NextResponse.redirect(new URL('/sign-in', req.url))
  }

  // Try to parse token to validate it's valid JSON
  try {
    const tokenData = JSON.parse(token.value)

    if (!tokenData || typeof tokenData !== 'object') {
      console.log('Invalid token format, redirecting to sign-in')

      return NextResponse.redirect(new URL('/sign-in', req.url))
    }
  } catch (error) {
    console.log('Token parsing failed, redirecting to sign-in')

    return NextResponse.redirect(new URL('/sign-in', req.url))
  }

  // Let JWT handle its own expiration - don't force daily logout
  return NextResponse.next()
}

// Updated matcher without regex lookahead
export const config = {
  // matcher: ['/((?!login|logout).*)'] // Apply middleware to all routes except /login and /logout
  matcher: ['/((?!login|logout|register|verify-otp).*)']
}
