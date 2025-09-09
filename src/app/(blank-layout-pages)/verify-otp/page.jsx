'use client'

import { useEffect, useState } from 'react'

import { useSearchParams } from 'next/navigation'

import Link from 'next/link'

import { TextField, Button, Typography, Divider, CircularProgress, Alert, Box, FormLabel } from '@mui/material'

import Logo from '@components/layout/shared/LogoWhite'
import axios from 'axios'

export default function VerifyOtpPage() {
  const [userId, setUserId] = useState('')
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendMsg, setResendMsg] = useState('')
  const searchParams = useSearchParams()
  const initialEmail = searchParams.get('email') // 👈 pulled from URL
  const [userEmail, setUserEmail] = useState(initialEmail || '')
  const [email, setEmail] = useState('')   // ✅ put this back
 console.log('Email !!:',initialEmail)

  useEffect(() => {
    const id = searchParams.get('user_id')

    if (id) {
      setUserId(id)

      // 🔄 Fetch email by user ID
      axios
        .post('/api/get-user-email', { user_id: id })
        .then(res => {
          if (res.data?.email) {
            console.log('Email22:', res.data.email)
            setUserEmail(res.data.email)   // ✅ works now
          }
        })
        .catch(err => {
          console.error('Failed to fetch email', err)
        })
    }
  }, [searchParams])
  /* useEffect(() => {
    const idFromUrl = searchParams.get('user_id')
    const emailFromUrl = searchParams.get('email')
    console.log('Email 22 !!:',emailFromUrl)

    if (idFromUrl) {
      setUserId(idFromUrl)
   }

    
  }, [searchParams])
 */

  console.log('📍 Loaded: Root verify-otp22')

  const handleVerify = async () => {
    setLoading(true)
    setMessage('')
    setResendMsg('')

    const res = await fetch('/api/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, otp })
    })

    const result = await res.json()

    setMessage(result.message)
    setLoading(false)

    // 👇 Fill User Email Box if backend returned it
  if (result.email) {
    setUserEmail(result.email)
  }

    if (result.success) {
      setTimeout(() => (window.location.href = '/login'), 3000)
    }
  }

  const handleResendOtp = async () => {
    setResendMsg('Sending new OTP...')

    const res = await fetch('/api/resend-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId })
    })

    const result = await res.json()

    setResendMsg(result.message)
  }

  return (
    <div className='flex flex-col justify-center items-center min-bs-[100dvh] relative p-6 bg-gradient-to-tr from-deligo-900 to-deligo-900 via-deligo-600'>
      <div className=' bg-deligo-600 flex flex-col sm:is-[450px] rounded-2xl shadow-[0px_9px_12px_-1px_rgba(0,_0,_0,_0.3)] pt-6 px-4 pb-6 mb-3'>
        <Box className=' flex flex-wrap justify-center items-center text-center mt-0 mb-3'>
          <Link href='/'>
            <Logo logoHeight='50' />
          </Link>
          <Typography variant='h5' className='text-center mb-0 font-semibold w-full text-white'>
            Please Verify Your Email
          </Typography>
          <Typography variant='h6' className='text-center mb-1 font-medium w-full text-white'>
            An OTP has been sent to your email
          </Typography>
        </Box>
        <div className='bg-white shadow-[0px_9px_12px_-1px_rgba(0,_0,_0,_0.3)] rounded-xl px-8 py-6 w-full max-w-md'>
          <div className='space-y-4'>
            <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }} className='mb-3'>
              User Email
            </FormLabel>
            <TextField
              fullWidth
              label='User Email'
              //value={userId}
              value={userEmail}
              onChange={e => setUserEmail(e.target.value)}
              InputProps={{ readOnly: true }}
              className='mt-2'
            />

            <Box className='mt-4'>
              <FormLabel sx={{ fontSize: 16, fontWeight: 600, color: 'black' }} className='mb-3'>
                Enter OTP
              </FormLabel>
              <TextField
                fullWidth
                label='Enter OTP'
                value={otp}
                onChange={e => setOtp(e.target.value)}
                className='mt-2'
              />
            </Box>
            <Button
              variant='contained'
              color='primary'
              onClick={handleVerify}
              disabled={loading}
              fullWidth
              className='h-12'
            >
              {loading ? <CircularProgress size={24} /> : 'Verify OTP'}
            </Button>

            {message && (
              <Typography variant='body2' className='text-center text-gray-600'>
                {message}
              </Typography>
            )}
          </div>

          <Divider className='my-6' />

          <Button variant='outlined' color='secondary' onClick={handleResendOtp} fullWidth className='h-12'>
            Resend OTP
          </Button>

          {resendMsg && (
            <Alert severity='success' className='mt-4'>
              {resendMsg}
            </Alert>
          )}
        </div>
      </div>
    </div>
  )
}
