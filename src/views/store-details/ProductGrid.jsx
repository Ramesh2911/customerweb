'use client'

import React, { useState } from 'react'

import { Pagination, FormControl, InputLabel, Select, MenuItem } from '@mui/material'

import ProductCard from '@/components/card-statistics/productCard'

// Demo product data
const demoProducts = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  title: `Product ${i + 1}`,
  category: i % 2 === 0 ? 'Electronics' : 'Fashion',
  price: (i + 1) * 150,
  image: `https://picsum.photos/400?random=${i + 1}`
}))

const categories = ['All', 'Electronics', 'Fashion']

const ProductGrid = ({ onAddToCart }) => {
  const [page, setPage] = useState(1)
  const [category, setCategory] = useState('All')
  const itemsPerPage = 8

  const filtered = category === 'All' ? demoProducts : demoProducts.filter(p => p.category === category)

  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage)

  return (
    <div className='p-4'>
      {/* Filters */}
      <div className='flex flex-wrap gap-4 mb-6 justify-between items-center'>
        {/* Category Filter */}
        <FormControl size='small' className='min-w-[150px]'>
          <InputLabel>Category</InputLabel>
          <Select
            value={category}
            label='Category'
            onChange={e => {
              setCategory(e.target.value)
              setPage(1)
            }}
          >
            {categories.map((cat, idx) => (
              <MenuItem key={idx} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </div>

      {/* Product Grid */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
        {paginated.map(product => (
          <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
        ))}
      </div>

      {/* Pagination */}
      <div className='flex justify-center mt-8'>
        <Pagination
          count={Math.ceil(filtered.length / itemsPerPage)}
          page={page}
          onChange={(e, value) => setPage(value)}
          color='primary'
        />
      </div>
    </div>
  )
}

export default ProductGrid
