'use client'

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import Link from 'next/link'
import { useRouter } from 'next/navigation'

//import { useRouter } from 'next/router'
import axios from 'axios'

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

import AddressManager from '@/components/address/AddressManager'

// MUI Imports

import Logo from '@components/layout/shared/Logo'

const Login = () => {
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [info, setInfo] = useState({ userEmail: '', password: '' })
  const [errormessage, setErrorMessage] = useState('')
  const [isLogin, setLogin] = useState([])
  const [loading, setLoading] = useState(false)
  const [alertMsg, setAlertMsg] = useState(null)
  const [redirectTo, setRedirectTo] = useState(null)
  const [openForgot, setOpenForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotMsg, setForgotMsg] = useState(null)
  const [address, setAddress] = useState(false)

  // Vars
  //console.log("🚀 Sending login for:", info.userEmail)
  // Hooks
  const router = useRouter()

  //console.log('Router object:', router);
  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const handleInput = e => {
    setInfo(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const navigate = () => {
    window.location.href = '/'
  }

  const handleLogin = async e => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await axios.post('/api/login', info)
      const data = response.data

      // ✅ Success path
      if (data.success) {
        const tokenJwt = data.tokenJwt
        let tokenData = {}

        try {
          tokenData = typeof data.tokenData === 'string' ? JSON.parse(data.tokenData) : data.tokenData || {}
        } catch (err) {
          console.error('Failed to parse tokenData from login response', err)
          tokenData = data.tokenData || {}
        }

        // Normalize commonly used fields so other components can read them reliably
        const normalized = {
          ...tokenData,
          userAddressLine: tokenData.userAddressLine || tokenData.userAddress || tokenData.userAddressLine || '',
          userCountryCode: tokenData.userCountryCode || tokenData.userCountry || '',
          userPostalCode: tokenData.userPostalCode || tokenData.postal_code || tokenData.postalCode || ''
        }

        // Persist normalized token data
        localStorage.setItem('tokenData', JSON.stringify(normalized))

        // Store userId consistently (server uses userID)
        if (normalized.userID) localStorage.setItem('userId', normalized.userID)

        console.log('token user data from login form', normalized)

        // Notify other components that tokenData changed
        if (window && window.dispatchEvent) window.dispatchEvent(new Event('tokenUpdated'))

        setAddress(true)
        router.push('/')
      }
    } catch (error) {
      // ✅ Safer error handling
      const data = error?.response?.data || {}

      console.error('❌ Login failed:', data)

      if (data?.redirectTo) {
        console.log('🔁 Redirecting to:', data.redirectTo)
        router.push(data.redirectTo)

        return
      }

      setAlertMsg(
        <Alert severity='error' color='primary'>
          <AlertTitle>{data?.error || 'Login Failed'}</AlertTitle>
        </Alert>
      )

      setTimeout(() => setAlertMsg(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  // 🔑 Forgot Password API call
  const handleForgotPassword = async () => {
    if (!forgotEmail) return

    try {
      const res = await axios.post('/api/forgot-password', { email: forgotEmail })
      const data = res.data

      if (data.success) {
        setForgotMsg(
          <Alert severity='success'>
            <AlertTitle>{data.message || 'Reset link sent!'}</AlertTitle>
          </Alert>
        )
      } else {
        setForgotMsg(
          <Alert severity='error'>
            <AlertTitle>{data.error || 'Something went wrong'}</AlertTitle>
          </Alert>
        )
      }
    } catch (err) {
      setForgotMsg(
        <Alert severity='error'>
          <AlertTitle>Error sending reset link</AlertTitle>
        </Alert>
      )
    }
  }

  return (
    <Box className='flex flex-col sm:is-[450px] rounded-2xl pt-4 pb-6 px-6 bg-white dark:bg-black'>
      <Box className=' flex flex-wrap justify-center items-center text-center mt-5'>
        <Link href='/'>
          <Logo logoHeight='50' />
        </Link>
      </Box>
      {alertMsg && <Box className='py-4 text-white font-bold'>{alertMsg}</Box>}

      <form autoComplete='off' onSubmit={handleLogin} className='flex flex-col gap-5 mt-5'>
        <TextField
          autoFocus
          fullWidth
          required
          label='Email Id'
          name='userEmail'
          onChange={e => handleInput(e)}
          InputLabelProps={{ shrink: true }}
          placeholder='Enter Your Email Here'
          sx={{
            '& .MuiInputBase-input': {
              //color: 'white',
              '::placeholder': {
                //color: 'white',
                opacity: '0.7' // ensures it's not transparent
              }
            }

            // '& .MuiInputLabel-root': { color: 'white' },
            // '& .MuiOutlinedInput-root': {
            //   '& fieldset': { borderColor: 'white' },
            //   '&:hover fieldset': { borderColor: 'white' },
            //   '&.Mui-focused fieldset': { borderColor: 'white' }
          }}
        />
        <TextField
          fullWidth
          required
          onChange={e => handleInput(e)}
          label='Password'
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
          sx={{
            '& .MuiInputBase-input': {
              //color: 'white',
              '::placeholder': {
                //color: 'white',
                opacity: '0.7' // ensures it's not transparent
              }
            }

            // '& .MuiInputLabel-root': { color: 'white' },
            // '& .MuiOutlinedInput-root': {
            //   '& fieldset': { borderColor: 'white' },
            //   '&:hover fieldset': { borderColor: 'white' },
            //   '&.Mui-focused fieldset': { borderColor: 'white' }
          }}
        />
        <Button fullWidth variant='contained' type='submit' className='bg-gradient-to-tr from-pink-900 to-primary'>
          Log In
        </Button>
        {/* ✅ Forgot password link */}
        <div className='flex justify-center mt-1'>
          <Typography
            color='primary'
            sx={{ cursor: 'pointer', fontSize: '0.9rem' }}
            onClick={() => setOpenForgot(true)}
          >
            Forgot Password
          </Typography>
        </div>
      </form>
      <div className='flex justify-center items-center flex-wrap gap-2 mt-3'>
        <Typography>New on Deligo?</Typography>
        <Typography component={Link} href='/register' color='primary'>
          Create an account
        </Typography>
      </div>
      {/* ✅ Forgot Password Dialog */}
      <Dialog open={openForgot} onClose={() => setOpenForgot(false)}>
        <DialogTitle>Reset Password</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin='dense'
            label='Email Address'
            type='email'
            value={forgotEmail}
            onChange={e => setForgotEmail(e.target.value)}
          />
          {forgotMsg && <Box mt={2}>{forgotMsg}</Box>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenForgot(false)}>Cancel</Button>
          <Button onClick={handleForgotPassword} variant='contained'>
            Send Reset Link
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Login
