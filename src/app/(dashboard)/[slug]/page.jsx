'use client'
import { Suspense, useState, useEffect } from 'react'

import axios from 'axios'

import MainController from '@/components/controller/mainPagesController/mainController'

import Loader from '@components/loader'

const CategoryPage = ({ params }) => {
  const [categoryId, setCategoryId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const slug = params?.slug || ''

  useEffect(() => {
    const fetchCategoryId = async () => {
      try {
        setLoading(true)

        // Fetch all categories to find the matching one
        const response = await axios.get('/api/categories/parent-categories')
        let data = response.data

        if (data && data.success && Array.isArray(data.data)) {
          data = data.data
        }

        // Find category by label (case-insensitive)
        const category = Array.isArray(data)
          ? data.find(item => item.category_name.toLowerCase() === slug.toLowerCase())
          : null

        if (category) {
          setCategoryId(category.cid)

          //console.log('Found categoryId:', category.cid)
        } else {
          setError('Category not found')
        }
      } catch (err) {
        console.error('Error fetching category:', err)
        setError('Failed to load category')
      } finally {
        setLoading(false)
      }
    }

    if (slug) {
      fetchCategoryId()
    }
  }, [slug])

  if (loading) {
    return <Loader />
  }

  if (error || !categoryId) {
    return <div>Invalid category URL</div>
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MainController categoryId={categoryId} />
    </Suspense>
  )
}

export default CategoryPage
