'use client'
import { useEffect, useState } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

export default function VerifyEmailPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')
  const [status, setStatus] = useState('Verifying...')

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await fetch(`/api/verify-email?token=${token}`)

        if (res.ok) {
          setStatus('Email verified! Redirecting to login...')
          setTimeout(() => router.push('/login'), 3000)
        } else {
          setStatus('Invalid or expired verification link.')
        }
      } catch (err) {
        setStatus('Something went wrong.')
      }
    }

    if (token) {
      verify()
    } else {
      setStatus('No token provided.')
    }
  }, [token])

  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>{status}</h2>
    </div>
  )
}
