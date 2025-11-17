'use client'

import { useState, useEffect } from 'react'

// Custom hook for fetching product average rating
export const useProductRating = productId => {
  const [rating, setRating] = useState({
    average: 0,
    total: 0,
    loading: true,
    error: null
  })

  useEffect(() => {
    if (!productId) {
      setRating({
        average: 0,
        total: 0,
        loading: false,
        error: 'No product ID provided'
      })

      return
    }

    const fetchRating = async () => {
      try {
        setRating(prev => ({ ...prev, loading: true, error: null }))

        const response = await fetch(`/api/rating/product/average?product_id=${productId}`)
        const result = await response.json()

        if (result.success) {
          setRating({
            average: result.data.average_rating,
            total: result.data.total_ratings,
            loading: false,
            error: null
          })
        } else {
          setRating({
            average: 0,
            total: 0,
            loading: false,
            error: result.message || 'Failed to fetch rating'
          })
        }
      } catch (error) {
        console.error('Error fetching product rating:', error)
        setRating({
          average: 0,
          total: 0,
          loading: false,
          error: 'Network error'
        })
      }
    }

    fetchRating()
  }, [productId])

  return rating
}

// Custom hook for fetching multiple product ratings (batch)
export const useMultipleProductRatings = productIds => {
  const [ratings, setRatings] = useState({
    data: {},
    loading: true,
    error: null
  })

  useEffect(() => {
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      setRatings({
        data: {},
        loading: false,
        error: 'No product IDs provided'
      })

      return
    }

    const fetchRatings = async () => {
      try {
        setRatings(prev => ({ ...prev, loading: true, error: null }))

        const response = await fetch('/api/rating/product/average', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ product_ids: productIds })
        })

        const result = await response.json()

        if (result.success) {
          setRatings({
            data: result.data,
            loading: false,
            error: null
          })
        } else {
          setRatings({
            data: {},
            loading: false,
            error: result.message || 'Failed to fetch ratings'
          })
        }
      } catch (error) {
        console.error('Error fetching product ratings:', error)
        setRatings({
          data: {},
          loading: false,
          error: 'Network error'
        })
      }
    }

    fetchRatings()
  }, [productIds])

  return ratings
}

// Simple rating display component for product cards
export const ProductRatingDisplay = ({
  productId,
  showCount = true,
  size = 'small',
  iconClass = '',
  className = ''
}) => {
  const { average, total, loading, error } = useProductRating(productId)

  if (loading) {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <div className='flex gap-1'>
          {[1, 2, 3, 4, 5].map(star => (
            <i
              key={star}
              className={`ri-star-line ${iconClass}`}
              style={{
                color: '#e5e7eb',
                fontSize: size === 'small' ? '14px' : size === 'large' ? '20px' : '16px'
              }}
            />
          ))}
        </div>
        {showCount && <span className='text-sm text-gray-400'>...</span>}
      </div>
    )
  }

  if (error || average === 0) {
    return (
      <div className={`flex items-center gap-1 ${className}`}>
        <div className='flex gap-1'>
          {[1, 2, 3, 4, 5].map(star => (
            <i
              key={star}
              className={`ri-star-line ${iconClass}`}
              style={{
                color: '#e5e7eb',
                fontSize: size === 'small' ? '14px' : size === 'large' ? '20px' : '16px'
              }}
            />
          ))}
        </div>
        {showCount && <span className='text-sm text-gray-500'>(0)</span>}
      </div>
    )
  }

  const fullStars = Math.floor(average)
  const hasHalfStar = average % 1 >= 0.5

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className='flex gap-1'>
        {[1, 2, 3, 4, 5].map(star => {
          let iconClass = 'ri-star-line'
          let color = '#e5e7eb'

          if (star <= fullStars) {
            iconClass = 'ri-star-fill'
            color = '#eab308'
          } else if (star === fullStars + 1 && hasHalfStar) {
            iconClass = 'ri-star-half-line'
            color = '#eab308'
          }

          return (
            <i
              key={star}
              className={iconClass}
              style={{
                color,
                fontSize: size === 'small' ? '14px' : size === 'large' ? '20px' : '16px'
              }}
            />
          )
        })}
      </div>
      {showCount && (
        <span className='text-sm text-gray-600'>
          {average.toFixed(1)} ({total})
        </span>
      )}
    </div>
  )
}
