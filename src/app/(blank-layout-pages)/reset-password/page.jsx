'use client'
import { useState, useEffect } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

// Next Imports
import Link from 'next/link'

import {
  Card,
  CardContent,
  TextField,
  IconButton,
  InputAdornment,
  Button,
  Alert,
  AlertTitle,
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'

import Logo from '@components/layout/shared/Logo'

export default function ResetPasswordPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [alertMsg, setAlertMsg] = useState(null)
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [isConfirmPasswordShown, setIsConfirmPasswordShown] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      setError('Invalid or missing reset token. Please request a new password reset.')
    }
  }, [token])

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)
  const handleClickShowConfirmPassword = () => setIsConfirmPasswordShown(show => !show)

  const handleSubmit = async e => {
    e.preventDefault()

    // Clear previous messages
    setError('')
    setSuccess('')
    setIsLoading(true)

    if (!token) {
      setError('Invalid or missing reset token. Please request a new password reset.')
      setIsLoading(false)

      return
    }

    if (password !== confirmPassword) {
      setError("Passwords don't match")
      setIsLoading(false)

      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      setIsLoading(false)

      return
    }

    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      })

      const data = await res.json()

      if (data.success) {
        setSuccess('Password reset successfully! Redirecting to login...')
        setTimeout(() => router.push('/login'), 2000)
      } else {
        setError(data.error || 'Something went wrong')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='flex flex-col justify-center items-center min-bs-[100dvh] relative p-6 bg-gradient-to-tr from-deligo-500 to-deligo-800 via-deligo-600'>
      <Card className='flex flex-col sm:is-[450px] rounded-2xl shadow-[5px_5px_15px_-3px_rgba(0,_0,_0,_0.15)] p-4'>
        <Box className=' flex flex-wrap justify-center items-center text-center mt-5'>
          <Link href='/'>
            <Logo logoHeight='50' />
          </Link>
        </Box>

        {alertMsg && <Box className='py-4 text-white font-bold'>{alertMsg}</Box>}
        <CardContent>
          {error && (
            <Alert severity='error' className='mb-4'>
              {/* <AlertTitle>Error</AlertTitle> */}
              {error}
            </Alert>
          )}
          {success && (
            <Alert severity='success' className='mb-4'>
              <AlertTitle>Success</AlertTitle>
              {success}
            </Alert>
          )}
          <form autoComplete='off' onSubmit={handleSubmit} className='flex flex-col gap-5'>
            <TextField
              fullWidth
              required
              onChange={e => setPassword(e.target.value)}
              label='New Password'
              id='outlined-adornment-password'
              name='password'
              type={isPasswordShown ? 'text' : 'password'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position='end'>
                    <IconButton
                      size='small'
                      edge='end'
                      onClick={handleClickShowPassword}
                      onMouseDown={e => e.preventDefault()}
                    >
                      <i className={`${isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'}`} />
                    </IconButton>
                  </InputAdornment>
                ),
                style: { paddingRight: 0 }
              }}
              InputLabelProps={{ shrink: true }}
              placeholder='Enter Your Password'
            />
            <TextField
              fullWidth
              required
              onChange={e => setConfirmPassword(e.target.value)}
              label='Confirm Password'
              id='outlined-adornment-password'
              name='confirmPassword'
              type={isConfirmPasswordShown ? 'text' : 'password'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position='end'>
                    <IconButton
                      size='small'
                      edge='end'
                      onClick={handleClickShowConfirmPassword}
                      onMouseDown={e => e.preventDefault()}
                    >
                      <i className={`${isConfirmPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'}`} />
                    </IconButton>
                  </InputAdornment>
                ),
                style: { paddingRight: 0 }
              }}
              InputLabelProps={{ shrink: true }}
              placeholder='Enter Your Confirm Password'
            />

            <Button
              fullWidth
              variant='contained'
              type='submit'
              disabled={isLoading || !token || !password || !confirmPassword}
              className='bg-gradient-to-tr from-pink-900 to-primary'
            >
              {isLoading ? 'Resetting Password...' : 'Reset Password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
