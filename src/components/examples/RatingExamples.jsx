'use client'

import React from 'react'

import { ProductRatingDisplay, useProductRating, useMultipleProductRatings } from '@/hooks/useProductRating'

// Example 1: Simple rating display for a single product
const SimpleProductCard = ({ productId, productName }) => {
  return (
    <div className='border rounded-lg p-4 shadow-sm'>
      <h3 className='font-semibold'>{productName}</h3>

      {/* Simple rating display */}
      <ProductRatingDisplay productId={productId} showCount={true} size='small' className='mt-2' />
    </div>
  )
}

// Example 2: Using the hook directly for more control
const CustomProductCard = ({ productId, productName }) => {
  const { average, total, loading, error } = useProductRating(productId)

  return (
    <div className='border rounded-lg p-4 shadow-sm'>
      <h3 className='font-semibold'>{productName}</h3>

      <div className='mt-2'>
        {loading ? (
          <span className='text-gray-400'>Loading rating...</span>
        ) : error ? (
          <span className='text-gray-400'>No ratings yet</span>
        ) : (
          <div className='flex items-center gap-2'>
            <span className='text-yellow-500'>★</span>
            <span className='text-sm'>
              {average.toFixed(1)} ({total} reviews)
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

// Example 3: Batch loading multiple product ratings (efficient for lists)
const ProductList = ({ products }) => {
  const productIds = products.map(p => p.id)
  const { data: ratings, loading, error } = useMultipleProductRatings(productIds)

  if (loading) return <div>Loading ratings...</div>
  if (error) return <div>Error loading ratings</div>

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
      {products.map(product => {
        const productRating = ratings[product.id]

        return (
          <div key={product.id} className='border rounded-lg p-4 shadow-sm'>
            <h3 className='font-semibold'>{product.name}</h3>
            <p className='text-gray-600'>${product.price}</p>

            {productRating && (
              <div className='mt-2 flex items-center gap-1'>
                <span className='text-yellow-500'>★</span>
                <span className='text-sm'>
                  {productRating.average_rating} ({productRating.total_ratings})
                </span>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export { SimpleProductCard, CustomProductCard, ProductList }
