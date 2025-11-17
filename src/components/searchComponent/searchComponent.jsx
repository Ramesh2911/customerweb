import { useState, useEffect } from 'react'

import { useRouter } from 'next/navigation'

import { Box, Button, IconButton, InputAdornment, TextField, useMediaQuery, Slide, Fade, useTheme } from '@mui/material'
import { styled } from '@mui/material/styles'

const SearchContainer = styled(Box)(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1)
}))

const SearchButton = styled(Button)(({ theme }) => ({
  borderRadius: 8,
  padding: '6px 16px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  textTransform: 'none',
  fontWeight: 500,
  minWidth: 'auto'
}))

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 8,
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#f9f9f9',
    transition: 'all 0.3s ease',
    '&:hover': {
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : '#f0f0f0'
    },
    '&.Mui-focused': {
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#fff',
      boxShadow: `0 0 0 2px ${theme.palette.mode === 'dark' ? 'rgba(144, 202, 249, 0.3)' : 'rgba(25, 118, 210, 0.2)'}`
    }
  },
  '& .MuiOutlinedInput-input': {
    padding: '10px 14px',
    color: theme.palette.text.primary
  }
}))

const SearchComponent = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [showMobileSearch, setShowMobileSearch] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const router = useRouter()
  const theme = useTheme()
  const isMobile = useMediaQuery('(max-width:600px)')

  useEffect(() => {
    // Close mobile search when switching to desktop view
    if (!isMobile && showMobileSearch) {
      setShowMobileSearch(false)
    }
  }, [isMobile, showMobileSearch])

  const handleSearch = e => {
    e.preventDefault()

    if (searchQuery.trim()) {
      router.push(`/product/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setShowMobileSearch(false)
      setSearchQuery('')
    }
  }

  const handleMobileClose = () => {
    setShowMobileSearch(false)
    setSearchQuery('')
  }

  return (
    <Box sx={{ position: 'relative' }}>
      {/* Desktop view */}
      {!isMobile && (
        <Box
          component='form'
          onSubmit={handleSearch}
          sx={{ display: 'flex', alignItems: 'center', gap: 1, zIndex: 999999 }}
          className='position-absolute'
        >
          <StyledTextField
            variant='outlined'
            size='small'
            placeholder='Search products...'
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i
                    className='ri-search-line'
                    style={{ color: isFocused ? theme.palette.primary.main : theme.palette.text.secondary }}
                  />
                </InputAdornment>
              ),
              sx: { pr: 1 }
            }}
            sx={{
              width: showMobileSearch ? 300 : 200,
              transition: 'width 0.3s ease'
            }}
          />
          <SearchButton
            variant='contained'
            color='primary'
            type='submit'
            disabled={!searchQuery.trim()}
            sx={{
              opacity: searchQuery.trim() ? 1 : 0.7
            }}
          >
            Search
          </SearchButton>
        </Box>
      )}

      {/* Mobile view */}
      {isMobile && (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {!showMobileSearch ? (
            <IconButton
              onClick={() => setShowMobileSearch(true)}
              color='primary'
              sx={{
                color: 'primary.main',
                '&:hover': {
                  backgroundColor:
                    theme.palette.mode === 'dark' ? 'rgba(144, 202, 249, 0.1)' : 'rgba(25, 118, 210, 0.1)'
                }
              }}
            >
              <i className='ri-search-line' />
            </IconButton>
          ) : (
            <Slide in={showMobileSearch} direction='left' timeout={300}>
              <Box
                component='form'
                onSubmit={handleSearch}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  width: '300px',
                  backgroundColor: theme.palette.background.paper,
                  borderRadius: 5,
                  py: 0.5,
                  px: 1,
                  boxShadow:
                    theme.palette.mode === 'dark' ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.1)',
                  border: theme.palette.mode === 'dark' ? `1px solid ${theme.palette.divider}` : 'none',
                  marginLeft: '-30px'
                }}
              >
                <IconButton size='small' onClick={handleMobileClose} sx={{ color: 'text.secondary' }}>
                  <i className='ri-arrow-left-line' />
                </IconButton>
                <TextField
                  fullWidth
                  variant='standard'
                  placeholder='Search...'
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  autoFocus
                  InputProps={{
                    disableUnderline: true,
                    sx: { fontSize: '1rem', py: 0.5 }
                  }}
                  sx={{ input: { color: 'text.primary' } }}
                />
                {/* <IconButton
                  type='submit'
                  disabled={!searchQuery.trim()}
                  sx={{
                    color: searchQuery.trim() ? 'primary.main' : 'grey.400'
                  }}
                >
                  <i className='ri-search-line' />
                </IconButton> */}
                <Button
                  variant='contained'
                  color='primary'
                  type='submit'
                  disabled={!searchQuery.trim()}
                  sx={{
                    opacity: searchQuery.trim() ? 1 : 0.7,
                    borderRadius: 15,
                    margin: '4px'
                  }}
                >
                  Search
                </Button>
              </Box>
            </Slide>
          )}
        </Box>
      )}
    </Box>
  )
}

export default SearchComponent
