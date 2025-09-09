'use client'

import React, { useState, useEffect } from 'react'

import { useSearchParams } from 'next/navigation'

import axios from 'axios'

import dayjs from 'dayjs'

import SearchView from '@/views/product/SearchView'

import Loader from '@/components/loader'

export default function SearchResultsPage() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!query) {
      setSearchResults([])
      setCount(0)

      return
    }

    setLoading(true)

    axios
      .post('/api/search', { query })
      .then(res => {
        const data = res.data

        console.log('Search API response:', data)

        if (data.success && Array.isArray(data.results)) {
          // Map the product data correctly
          const mapped = data.results.map(item => ({
            id: item.pid,
            product_name: item.product_name,
            parent_category_id: item.product_cat,
            product_short: item.product_short,
            product_desc: item.product_desc,
            product_image: item.product_image,
            price: parseFloat(item.price || 0),
            mrp_price: parseFloat(item.mrp_price || 0),
            stock_quantity: item.stock_quantity,
            brand: item.brand,
            sku: item.sku,
            vendor_id: item.vendor_id,
            company_name: item.company_name,
            shop_logo: item.shop_logo,
            latitude: item.latitude,
            longitude: item.longitude,
            shop_open_time: item.shop_open_time,
            shop_close_time: item.shop_close_time
          }))

          setSearchResults(mapped)
          setCount(mapped.length)
        } else {
          setSearchResults([])
          setCount(0)
        }
      })
      .catch(err => {
        console.error('Error fetching search results:', err)
        setSearchResults([])
        setCount(0)
      })
      .finally(() => setLoading(false))
  }, [query])

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-opacity-5 py-8 flex items-center justify-center'>
        <Loader />
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-opacity-5'>
      <SearchView results={searchResults} searchQuery={query} count={count} />
    </div>
  )
}
