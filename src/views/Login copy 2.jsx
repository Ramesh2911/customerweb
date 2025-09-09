'use client'

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import Link from 'next/link'
import { useRouter } from 'next/navigation'

//import { useRouter } from 'next/router'
import axios from 'axios'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'

import Button from '@mui/material/Button'

// Component Imports

import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import { Box, Typography } from '@mui/material'

import Logo from '@components/layout/shared/Logo'

const Login = () => {
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [info, setInfo] = useState({ userEmail: '', password: '' })
  const [errormessage, setErrorMessage] = useState('')
  const [isLogin, setLogin] = useState([])
  const [loading, setLoading] = useState(false)
  const [alertMsg, setAlertMsg] = useState(null)
  const [redirectTo, setRedirectTo] = useState(null)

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
        const tokenData = JSON.parse(data.tokenData)

        localStorage.setItem('tokenData', JSON.stringify(tokenData))

        // 👇 Add this line to store userId
        localStorage.setItem('userId', tokenData.userId)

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

  return (
    <div className='flex flex-col justify-center items-center min-bs-[100dvh] relative p-6 bg-gradient-to-tr from-deligo-500 to-deligo-800 via-deligo-600'>
      <Card className='flex flex-col sm:is-[450px] rounded-2xl shadow-[5px_5px_15px_-3px_rgba(0,_0,_0,_0.15)] p-4'>
        <Box className=' flex flex-wrap justify-center items-center text-center mt-5'>
          <Link href='/'>
            <Logo logoHeight='50' />
          </Link>
          {/* <Typography sx={{ fontSize: '45px' }} component='h1' className='text-white font-semibold ml-2'>
            Deligo
          </Typography> */}
        </Box>
        {/* {alertMsg !=''  ? <Box className='py-5 text-white font-bold'>{alertMsg}</Box> : null} */}
        {alertMsg && <Box className='py-4 text-white font-bold'>{alertMsg}</Box>}

        <CardContent>
          <form autoComplete='off' onSubmit={handleLogin} className='flex flex-col gap-5'>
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
          </form>
          <div className='flex justify-center items-center flex-wrap gap-2 mt-3'>
            <Typography>New on Deligo?</Typography>
            <Typography component={Link} href='/register' color='primary'>
              Create an account
            </Typography>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Login
