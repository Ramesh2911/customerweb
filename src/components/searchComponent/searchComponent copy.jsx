import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { Box, Button, Card, CardContent, IconButton, InputAdornment, TextField } from '@mui/material'

const SearchComponent = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  const handleSearch = e => {
    e.preventDefault()

    if (searchQuery.trim()) {
      router.push(`/product/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <div>
      <form onSubmit={handleSearch} className='flex gap-2 items-center'>
        <TextField
          fullWidth
          variant='outlined'
          size='small'
          placeholder='Search anything...'
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          autoFocus
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line text-gray-500' />
              </InputAdornment>
            )
          }}
          sx={{ minWidth: 180 }}
        />
        <Button variant='contained' color='primary' type='submit'>
          Search
        </Button>
      </form>
    </div>
  )
}

export default SearchComponent
