'use client'

import { useEffect, useState } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

import axios from 'axios'

// MUI
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import { Box, Typography } from '@mui/material'

import Logo from '@components/layout/shared/Logo'
import Loader from '@components/loader'

const VerifyOtp = () => {
  const [userId, setUserId] = useState('')

  //const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [alertMsg, setAlertMsg] = useState(null)
  const [resendMsg, setResendMsg] = useState(null)
  const [email, setEmail] = useState('') // ✅ put this back

  const router = useRouter()
  const searchParams = useSearchParams()

  // ✅ Get userId from URL and fetch email
  // ✅ Get userId from URL and fetch email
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
            setEmail(res.data.email) // ✅ works now
          }
        })
        .catch(err => {
          console.error('Failed to fetch email', err)
        })
    }
  }, [searchParams])

  const handleVerify = async e => {
    e.preventDefault()
    setLoading(true)
    setAlertMsg(null)

    try {
      const res = await axios.post('/api/verify-otp', { user_id: userId, otp })

      if (res.data.success) {
        setAlertMsg(
          <Alert severity='success'>
            <AlertTitle>Email Verified Successfully</AlertTitle>
            Redirecting to login...
          </Alert>
        )
        setTimeout(() => router.push('/login'), 3000)
      } else {
        setAlertMsg(
          <Alert severity='error'>
            <AlertTitle>{res.data.message || 'Verification Failed'}</AlertTitle>
          </Alert>
        )
      }
    } catch (error) {
      setAlertMsg(
        <Alert severity='error'>
          <AlertTitle>Server Error</AlertTitle>
        </Alert>
      )
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    try {
      const res = await axios.post('/api/resend-otp', { user_id: userId })

      setResendMsg(res.data.message || 'OTP resent to your email.')
    } catch {
      setResendMsg('Failed to resend OTP.')
    }

    setTimeout(() => setResendMsg(null), 3000)
  }

  return (
    <div className='flex flex-col justify-center items-center min-bs-[100dvh] relative p-6 bg-gradient-to-tr from-deligo-500 to-deligo-800 via-deligo-600'>
      <Card className='flex flex-col sm:is-[450px] rounded-2xl shadow-[5px_5px_15px_-3px_rgba(0,_0,_0,_0.15)] p-4'>
        <Box className='flex justify-center items-center text-center mt-5'>
          <Logo logoHeight='50' />
        </Box>

        {alertMsg && <Box className='py-4 text-white font-bold'>{alertMsg}</Box>}

        <CardContent>
          <form onSubmit={handleVerify} className='flex flex-col gap-5'>
            <TextField
              fullWidth
              label='Email'
              value={email}
              InputProps={{ readOnly: true }}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              fullWidth
              label='OTP'
              name='otp'
              placeholder='Enter OTP'
              required
              value={otp}
              onChange={e => setOtp(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />

            <Button
              fullWidth
              variant='contained'
              type='submit'
              className='bg-gradient-to-tr from-pink-900 to-primary'
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </Button>

            <Button fullWidth variant='outlined' onClick={handleResend} disabled={loading}>
              Resend OTP
            </Button>

            {resendMsg && <Typography className='text-green-500 text-center mt-2'>{resendMsg}</Typography>}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default VerifyOtp
