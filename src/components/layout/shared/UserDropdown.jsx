'use client'

// React Imports
import { useRef, useEffect, useState } from 'react'

// Next Imports
import Link from 'next/link'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import { styled } from '@mui/material/styles'
import Badge from '@mui/material/Badge'
import Avatar from '@mui/material/Avatar'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'

import zIndex from '@mui/material/styles/zIndex'

// Styled component for badge content
const BadgeContentSpan = styled('span')({
  width: 8,
  height: 8,
  borderRadius: '50%',
  cursor: 'pointer',
  backgroundColor: 'var(--mui-palette-success-main)',
  boxShadow: '0 0 0 2px var(--mui-palette-background-paper)'
})

const UserDropdown = () => {
  // Hooks (must be declared first)
  const router = useRouter()

  // States
  const [userFullName, setUserFullName] = useState('')
  const [imgSrc, setImgSrc] = useState('/images/avatars/1.png')
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState(null)

  // Refs
  const anchorRef = useRef(null)

  useEffect(() => {
    const loadUserData = () => {
      const tokenData = JSON.parse(localStorage.getItem('tokenData'))

      if (!tokenData) {
        console.log('No token data found in localStorage')
        setToken(null)

        return
      }

      console.log('User token data:', tokenData)
      setToken(tokenData)
      setUserFullName(tokenData.userFullname)

      console.log('token', tokenData)

      const profilePicSrc = tokenData.userProfilePicture
        ? `/asset/profile/${tokenData.userProfilePicture}`
        : '/images/avatars/1.png'

      setImgSrc(profilePicSrc)
    }

    // Load initial data
    loadUserData()

    // Listen for token updates
    const handleTokenUpdate = () => {
      console.log('UserDropdown: Token updated, refreshing user data...')
      loadUserData()
    }

    window.addEventListener('tokenUpdated', handleTokenUpdate)

    // Cleanup event listener
    return () => {
      window.removeEventListener('tokenUpdated', handleTokenUpdate)
    }
  }, [router])

  const handleDropdownOpen = () => {
    !open ? setOpen(true) : setOpen(false)
  }

  /* const handleDropdownClose = (event, url) => {
    if (url) {
      localStorage.removeItem('tokenData');
      localStorage.clear();
      router.push(url);
    }

    if (anchorRef.current && anchorRef.current.contains(event?.target)) {
      return
    }

    setOpen(false)
  }*/

  const handleDropdownClose = async (event, url) => {
    if (url) {
      try {
        // Call logout API
        const response = await fetch('/api/logout', {
          method: 'GET',
          credentials: 'include' // Ensure cookies are sent
        })

        if (response.ok) {
          // Remove token from local storage
          localStorage.removeItem('tokenData')
          localStorage.clear()

          // Redirect to login page
          router.push(url)
        } else {
          console.error('Logout failed')
        }
      } catch (error) {
        console.error('Error logging out:', error)
      }
    }

    if (anchorRef.current && anchorRef.current.contains(event?.target)) {
      return
    }

    setOpen(false)
  }

  return (
    <>
      <Badge
        ref={anchorRef}
        overlap='circular'
        badgeContent={<BadgeContentSpan onClick={handleDropdownOpen} />}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        className='mis-2'
      >
        <Avatar
          ref={anchorRef}
          alt='John Doe'
          src={imgSrc}
          onClick={handleDropdownOpen}
          className='cursor-pointer bs-[38px] is-[38px]'
        />
      </Badge>
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-end'
        anchorEl={anchorRef.current}
        className='min-is-[240px] !mbs-4 z-[1]'
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{
              transformOrigin: placement === 'bottom-end' ? 'right top' : 'left top'
            }}
          >
            <Paper className='shadow-lg'>
              <ClickAwayListener onClickAway={e => handleDropdownClose(e)}>
                <MenuList>
                  <div className='flex items-center plb-2 pli-4 gap-2' tabIndex={-1}>
                    <Avatar alt='{userFullName}' src={imgSrc} />
                    <div className='flex items-start flex-col'>
                      {!token || !token.userLoggedIn ? (
                        <>
                          <Typography className='font-medium' color='text.primary'>
                            Guest User
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            Sign in to access your account
                          </Typography>
                        </>
                      ) : (
                        <>
                          <Typography className='font-medium' color='text.primary'>
                            {userFullName}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {token.userEmail || 'Logged in user'}
                          </Typography>
                        </>
                      )}
                    </div>
                  </div>

                  <Divider className='mlb-1' />

                  {!token || !token.userLoggedIn ? (
                    // Guest user menu items
                    <>
                      <Link href='/login'>
                        <MenuItem className='gap-3' onClick={e => handleDropdownClose(e)}>
                          <i className='ri-login-circle-line' />
                          <Typography color='text.primary'>Sign In</Typography>
                        </MenuItem>
                      </Link>
                      <Link href='/register'>
                        <MenuItem className='gap-3' onClick={e => handleDropdownClose(e)}>
                          <i className='ri-user-add-line' />
                          <Typography color='text.primary'>Sign Up</Typography>
                        </MenuItem>
                      </Link>
                    </>
                  ) : (
                    // Logged in user menu items
                    <>
                      <MenuItem className='gap-3' onClick={e => handleDropdownClose(e)}>
                        <i className='ri-user-3-line' />
                        <Typography color='text.primary'>
                          <Link href='/profile'>My Profile</Link>
                        </Typography>
                      </MenuItem>
                      {/* <MenuItem className='gap-3' onClick={e => handleDropdownClose(e)}>
                        <i className='ri-settings-4-line' />
                        <Typography color='text.primary'>
                          <Link href='/settings'>Settings</Link>
                        </Typography>
                      </MenuItem> */}
                    </>
                  )}

                  {token && token.userLoggedIn && (
                    <div className='flex items-center plb-2 pli-4'>
                      <Button
                        fullWidth
                        variant='contained'
                        color='primary'
                        size='small'
                        endIcon={<i className='ri-logout-box-r-line' />}
                        onClick={e => handleDropdownClose(e, '/login')}
                        sx={{ '& .MuiButton-endIcon': { marginInlineStart: 1.5 } }}
                      >
                        Logout
                      </Button>
                    </div>
                  )}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default UserDropdown
